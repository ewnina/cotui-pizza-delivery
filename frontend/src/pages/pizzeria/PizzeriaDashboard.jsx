import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMisPedidos } from '../../services/pizzeriaApi';
import { usePizzeriaAuthStore } from '../../store/usePizzeriaStore';
import { updatePedidoEstado } from '../../services/api';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../../config/api';
import { 
  Package, Phone, MapPin, Clock, CheckCircle, 
  LogOut, Pizza, ShoppingBag, Settings, Bell
} from 'lucide-react';

export default function PizzeriaDashboard() {
  const navigate = useNavigate();
  const { pizzeria, logout } = usePizzeriaAuthStore();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('pendientes');
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    console.log('🏪 Pizzería actual:', pizzeria);
    
    if (!pizzeria) {
      console.log('❌ No hay pizzería, redirigiendo a login...');
      navigate('/panel-pizzeria/login');
      return;
    }

    loadPedidos();

    // WebSocket
    const socketInstance = io(SOCKET_URL);
    setSocket(socketInstance);

    socketInstance.on('connect', () => {
      console.log('✅ Pizzería conectada a WebSocket');
    });

    socketInstance.on('nuevo_pedido', (data) => {
      console.log('🔔 Nuevo pedido recibido:', data);
      if (data.pizzeria_id === pizzeria.id) {
        loadPedidos();
        playNotificationSound();
      }
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [pizzeria, navigate]);

  const loadPedidos = async () => {
    try {
      console.log('📦 Cargando pedidos...');
      setLoading(true);
      setError(null);
      
      const response = await getMisPedidos(pizzeria.id);
      console.log('✅ Pedidos cargados:', response.data.length);
      setPedidos(response.data);
    } catch (err) {
      console.error('❌ Error cargando pedidos:', err);
      console.error('Respuesta:', err.response?.data);
      setError(err.response?.data?.error || 'Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  const playNotificationSound = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.log('No se pudo reproducir sonido');
    }
  };

  const handleEstado = async (pedidoId, nuevoEstado) => {
    try {
      await updatePedidoEstado(pedidoId, nuevoEstado);
      loadPedidos();
      
      if (socket) {
        socket.emit('pedido_estado_actualizado', { pedidoId, estado: nuevoEstado });
      }
    } catch (err) {
      console.error(err);
      alert('Error al actualizar estado');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/panel-pizzeria/login');
  };

  const pedidosPendientes = pedidos.filter(p => 
    ['nuevo', 'preparando', 'listo'].includes(p.estado)
  );

  const pedidosCompletados = pedidos.filter(p => 
    ['entregado', 'cancelado'].includes(p.estado)
  );

  const pedidosActivos = activeTab === 'pendientes' ? pedidosPendientes : pedidosCompletados;

  if (loading && pedidos.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Cargando pedidos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-4">
            <p className="font-bold">Error al cargar pedidos</p>
            <p className="text-sm mt-2">{error}</p>
          </div>
          <button onClick={loadPedidos} className="btn-primary">
            Reintentar
          </button>
          <button onClick={handleLogout} className="btn-secondary ml-2">
            Cerrar Sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                <Pizza className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {pizzeria?.nombre}
                </h1>
                <p className="text-sm text-gray-600">Panel de Gestión</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:text-primary-600">
                <Bell className="w-6 h-6" />
                {pedidosPendientes.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                    {pedidosPendientes.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => navigate('/panel-pizzeria/productos')}
                className="p-2 text-gray-600 hover:text-primary-600"
                title="Productos"
              >
                <ShoppingBag className="w-6 h-6" />
              </button>

              <button
                onClick={() => navigate('/panel-pizzeria/perfil')}
                className="p-2 text-gray-600 hover:text-primary-600"
                title="Configuración"
              >
                <Settings className="w-6 h-6" />
              </button>

              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600"
                title="Cerrar sesión"
              >
                <LogOut className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('pendientes')}
              className={`py-4 border-b-2 font-medium transition-colors ${
                activeTab === 'pendientes'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Pendientes ({pedidosPendientes.length})
            </button>
            <button
              onClick={() => setActiveTab('historial')}
              className={`py-4 border-b-2 font-medium transition-colors ${
                activeTab === 'historial'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Historial ({pedidosCompletados.length})
            </button>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="container mx-auto px-4 py-8">
        {pedidosActivos.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <p className="text-xl text-gray-600">
              {activeTab === 'pendientes' 
                ? 'No hay pedidos pendientes' 
                : 'No hay pedidos en el historial'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pedidosActivos.map(pedido => (
              <PedidoCard
                key={pedido.id}
                pedido={pedido}
                onEstado={handleEstado}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PedidoCard({ pedido, onEstado }) {
  const estadosConfig = {
    nuevo: { color: 'blue', label: 'Nuevo', accion: 'Aceptar', siguiente: 'preparando' },
    preparando: { color: 'yellow', label: 'En Preparación', accion: 'Marcar Listo', siguiente: 'listo' },
    listo: { color: 'green', label: 'Listo', accion: 'Entregado a Delivery', siguiente: 'en_camino' },
    en_camino: { color: 'purple', label: 'En Camino', accion: null, siguiente: null },
    entregado: { color: 'green', label: 'Entregado', accion: null, siguiente: null },
    cancelado: { color: 'red', label: 'Cancelado', accion: null, siguiente: null }
  };

  const config = estadosConfig[pedido.estado];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl font-bold text-primary-600">#{pedido.id}</span>
        <span className={`px-3 py-1 rounded-full text-xs font-medium bg-${config.color}-100 text-${config.color}-800`}>
          {config.label}
        </span>
      </div>

      <div className="mb-4">
        <p className="font-medium text-gray-900">{pedido.cliente_nombre}</p>
        <div className="flex items-center text-sm text-gray-600 mt-1">
          <Phone className="w-4 h-4 mr-2" />
          <a href={`tel:${pedido.cliente_telefono}`} className="hover:text-primary-600">
            {pedido.cliente_telefono}
          </a>
        </div>
      </div>

      <div className="mb-4 pb-4 border-b">
        <div className="flex items-start text-sm text-gray-600">
          <MapPin className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
          <div>
            <p>{pedido.calle}</p>
            {pedido.sector && <p className="text-xs">{pedido.sector}</p>}
            {pedido.referencia && <p className="text-xs text-gray-500 mt-1">📍 {pedido.referencia}</p>}
          </div>
        </div>
      </div>

      <div className="mb-4 pb-4 border-b">
        <div className="flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>RD${pedido.total.toFixed(2)}</span>
        </div>
      </div>

      {pedido.notas && (
        <div className="mb-4 p-3 bg-yellow-50 rounded-lg">
          <p className="text-sm font-medium text-yellow-900 mb-1">Notas:</p>
          <p className="text-sm text-yellow-800">{pedido.notas}</p>
        </div>
      )}

      {config.accion && (
        <button onClick={() => onEstado(pedido.id, config.siguiente)} className="w-full btn-primary">
          <CheckCircle className="w-5 h-5 inline mr-2" />
          {config.accion}
        </button>
      )}

      <div className="mt-3 flex items-center justify-center text-xs text-gray-500">
        <Clock className="w-3 h-3 mr-1" />
        {new Date(pedido.created_at).toLocaleString('es-DO', {
          month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        })}
      </div>
    </div>
  );
}
