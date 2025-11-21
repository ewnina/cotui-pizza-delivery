import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPedidosPendientes } from '../../services/deliveryApi';
import { updatePedidoEstado } from '../../services/api';
import { useDeliveryAuthStore } from '../../store/useDeliveryStore';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../../config/api';
import { 
  Truck, Phone, MapPin, Package, LogOut, 
  CheckCircle, User, Store, ArrowRight,
  Navigation, Clock
} from 'lucide-react';

export default function DeliveryDashboard() {
  const navigate = useNavigate();
  const { delivery, logout } = useDeliveryAuthStore();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!delivery) {
      navigate('/delivery');
      return;
    }

    loadPedidos();

    // WebSocket
    console.log('🔌 Conectando a WebSocket:', SOCKET_URL);
    const socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });
    
    setSocket(socketInstance);

    socketInstance.on('connect', () => {
      console.log('✅ Delivery conectado a WebSocket');
      // Unirse a la sala de delivery
      socketInstance.emit('join_room', { 
        role: 'delivery', 
        userId: delivery.id 
      });
    });

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Error de conexión WebSocket:', error);
    });

    socketInstance.on('nuevo_pedido', (data) => {
      console.log('🔔 Nuevo pedido recibido:', data);
      loadPedidos();
      playNotificationSound();
    });

    socketInstance.on('nuevo_pedido_disponible', (data) => {
      console.log('🔔 Nuevo pedido disponible:', data);
      loadPedidos();
      playNotificationSound();
    });

    socketInstance.on('pedido_estado_actualizado', (data) => {
      console.log('📦 Estado de pedido actualizado:', data);
      loadPedidos();
    });

    return () => {
      console.log('👋 Desconectando WebSocket');
      socketInstance.disconnect();
    };
  }, [delivery, navigate]);

  const loadPedidos = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getPedidosPendientes();
      setPedidos(response.data);
      console.log(`📦 Pedidos cargados: ${response.data.length}`);
    } catch (err) {
      console.error('❌ Error cargando pedidos:', err);
      setError('Error al cargar pedidos');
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
      
      oscillator.frequency.value = 1000;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      console.log('No se pudo reproducir sonido');
    }
  };

  const handleTomarPedido = async (pedidoId) => {
    try {
      console.log(`🚚 Tomando pedido #${pedidoId}`);
      await updatePedidoEstado(pedidoId, 'en_camino');
      
      // Emitir evento por socket
      if (socket) {
        socket.emit('delivery_tomo_pedido', { 
          pedidoId, 
          deliveryId: delivery.id,
          deliveryNombre: delivery.nombre
        });
        socket.emit('pedido_estado_actualizado', { 
          pedidoId, 
          estado: 'en_camino' 
        });
      }
      
      loadPedidos();
    } catch (err) {
      console.error('❌ Error al tomar pedido:', err);
      alert('Error al tomar pedido');
    }
  };

  const handleEntregar = async (pedidoId) => {
    if (!confirm('¿Confirmar que el pedido fue entregado?')) return;
    
    try {
      console.log(`✅ Entregando pedido #${pedidoId}`);
      await updatePedidoEstado(pedidoId, 'entregado');
      
      if (socket) {
        socket.emit('pedido_estado_actualizado', { 
          pedidoId, 
          estado: 'entregado' 
        });
      }
      
      loadPedidos();
    } catch (err) {
      console.error('❌ Error al marcar como entregado:', err);
      alert('Error al marcar como entregado');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/delivery');
  };

  const pedidosListos = pedidos.filter(p => p.estado === 'listo');
  const pedidosEnCamino = pedidos.filter(p => p.estado === 'en_camino');

  if (loading && pedidos.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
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
            {error}
          </div>
          <button onClick={loadPedidos} className="btn-primary">
            Reintentar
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
              <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  {delivery?.nombre}
                </h1>
                <div className="flex items-center space-x-2">
                  <p className="text-sm text-gray-600">
                    {delivery?.vehiculo} - {delivery?.placa}
                  </p>
                  {socket?.connected && (
                    <span className="flex items-center text-xs text-green-600">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                      En línea
                    </span>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-purple-600 font-medium">Listos</p>
                  <p className="text-3xl font-bold text-purple-900">
                    {pedidosListos.length}
                  </p>
                </div>
                <Package className="w-12 h-12 text-purple-400" />
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">En Camino</p>
                  <p className="text-3xl font-bold text-blue-900">
                    {pedidosEnCamino.length}
                  </p>
                </div>
                <Truck className="w-12 h-12 text-blue-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="container mx-auto px-4 py-8">
        {/* Pedidos Listos */}
        {pedidosListos.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              📦 Pedidos Listos para Entregar ({pedidosListos.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pedidosListos.map(pedido => (
                <PedidoCard
                  key={pedido.id}
                  pedido={pedido}
                  onTomar={handleTomarPedido}
                  tipo="listo"
                />
              ))}
            </div>
          </div>
        )}

        {/* Pedidos En Camino */}
        {pedidosEnCamino.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              🚚 Tus Entregas en Camino ({pedidosEnCamino.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pedidosEnCamino.map(pedido => (
                <PedidoCard
                  key={pedido.id}
                  pedido={pedido}
                  onEntregar={handleEntregar}
                  tipo="en_camino"
                />
              ))}
            </div>
          </div>
        )}

        {/* Sin pedidos */}
        {pedidosListos.length === 0 && pedidosEnCamino.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <p className="text-xl text-gray-600 mb-2">
              No hay pedidos disponibles
            </p>
            <p className="text-sm text-gray-500">
              Te notificaremos cuando haya nuevos pedidos listos
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function PedidoCard({ pedido, onTomar, onEntregar, tipo }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl font-bold text-purple-600">
          #{pedido.id}
        </span>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          tipo === 'listo' 
            ? 'bg-purple-100 text-purple-800' 
            : 'bg-blue-100 text-blue-800'
        }`}>
          {tipo === 'listo' ? 'Listo' : 'En Camino'}
        </span>
      </div>

      {/* Pizzería */}
      <div className="mb-4 pb-4 border-b">
        <div className="flex items-center space-x-2 mb-2">
          <Store className="w-4 h-4 text-gray-600" />
          <p className="font-medium text-gray-900">{pedido.pizzeria_nombre}</p>
        </div>
        {pedido.pizzeria_telefono && (
          <a 
            href={`tel:${pedido.pizzeria_telefono}`}
            className="flex items-center space-x-2 text-sm text-purple-600 hover:text-purple-700"
          >
            <Phone className="w-4 h-4" />
            <span>{pedido.pizzeria_telefono}</span>
          </a>
        )}
      </div>

      {/* Cliente */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 mb-2">
          <User className="w-4 h-4 text-gray-600" />
          <p className="font-medium text-gray-900">{pedido.cliente_nombre}</p>
        </div>
        <a 
          href={`tel:${pedido.cliente_telefono}`}
          className="flex items-center space-x-2 text-sm text-purple-600 hover:text-purple-700 mb-3"
        >
          <Phone className="w-4 h-4" />
          <span>{pedido.cliente_telefono}</span>
        </a>

        {/* Dirección */}
        <div className="flex items-start space-x-2">
          <MapPin className="w-4 h-4 text-gray-600 mt-1 flex-shrink-0" />
          <div className="text-sm text-gray-700">
            <p className="font-medium">{pedido.calle}</p>
            {pedido.sector && <p className="text-xs text-gray-600">{pedido.sector}</p>}
            {pedido.referencia && (
              <p className="text-xs text-gray-500 mt-1">📍 {pedido.referencia}</p>
            )}
          </div>
        </div>

        {/* Botón para ver más detalles */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-purple-600 hover:text-purple-700 mt-2 font-medium"
        >
          {expanded ? 'Ver menos' : 'Ver detalles del pedido'}
        </button>

        {/* Items (expandible) */}
        {expanded && pedido.items && (
          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs font-medium text-gray-700 mb-2">Items:</p>
            <div className="space-y-1">
              {pedido.items.map((item, idx) => (
                <p key={idx} className="text-xs text-gray-600">
                  • {item.cantidad}x {item.producto_nombre}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Total */}
      <div className="mb-4 pb-4 border-b">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Total a cobrar:</span>
          <span className="text-2xl font-bold text-gray-900">
            RD${pedido.total.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Tiempo */}
      <div className="flex items-center justify-center text-xs text-gray-500 mb-4">
        <Clock className="w-3 h-3 mr-1" />
        {new Date(pedido.created_at).toLocaleString('es-DO', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </div>

      {/* Acciones */}
      {tipo === 'listo' && onTomar && (
        <button
          onClick={() => onTomar(pedido.id)}
          className="w-full flex items-center justify-center space-x-2 btn-primary"
        >
          <Truck className="w-5 h-5" />
          <span>Tomar Pedido</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      )}

      {tipo === 'en_camino' && onEntregar && (
        <div className="space-y-2">
          {pedido.calle && (
            
           <a   href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pedido.calle + ', ' + (pedido.sector || 'Cotuí'))}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium"
            >
              <Navigation className="w-5 h-5" />
              <span>Ver en Mapa</span>
            </a>
          )}
          <button
            onClick={() => onEntregar(pedido.id)}
            className="w-full flex items-center justify-center space-x-2 btn-primary bg-green-600 hover:bg-green-700"
          >
            <CheckCircle className="w-5 h-5" />
            <span>Marcar Entregado</span>
          </button>
        </div>
      )}
    </div>
  );
}
