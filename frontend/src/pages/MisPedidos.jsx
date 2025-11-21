import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPedidosByCliente } from '../services/api';
import { useAuthStore } from '../store/useStore';
import Loading from '../components/common/Loading';
import { Package, Clock, CheckCircle, XCircle, Truck, ChefHat, Eye } from 'lucide-react';

export default function MisPedidos() {
  const navigate = useNavigate();
  const { cliente } = useAuthStore();
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log(cliente);
    
    if (!cliente) {
      navigate('/login');
      return;
    }
    loadPedidos();
  }, [cliente]);

  const loadPedidos = async () => {
    try {
      setLoading(true);
      const response = await getPedidosByCliente(cliente.id);
      setPedidos(response.data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Mis Pedidos</h1>

      {pedidos.length === 0 ? (
        <div className="text-center py-12">
          <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <p className="text-xl text-gray-600 mb-4">No tienes pedidos aún</p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Ver Pizzerías
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {pedidos.map(pedido => (
            <PedidoCard key={pedido.id} pedido={pedido} navigate={navigate} />
          ))}
        </div>
      )}
    </div>
  );
}

function PedidoCard({ pedido, navigate }) {
  const estadosConfig = {
    nuevo: {
      color: 'blue',
      icon: Clock,
      label: 'Nuevo',
      descripcion: 'Esperando confirmación de la pizzería'
    },
    preparando: {
      color: 'yellow',
      icon: ChefHat,
      label: 'En Preparación',
      descripcion: 'Tu pedido se está preparando'
    },
    listo: {
      color: 'green',
      icon: CheckCircle,
      label: 'Listo',
      descripcion: 'Esperando al delivery'
    },
    en_camino: {
      color: 'purple',
      icon: Truck,
      label: 'En Camino',
      descripcion: 'El delivery va hacia ti'
    },
    entregado: {
      color: 'green',
      icon: CheckCircle,
      label: 'Entregado',
      descripcion: 'Pedido completado'
    },
    cancelado: {
      color: 'red',
      icon: XCircle,
      label: 'Cancelado',
      descripcion: 'Este pedido fue cancelado'
    }
  };

  const config = estadosConfig[pedido.estado] || estadosConfig.nuevo;
  const IconComponent = config.icon;

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-2xl font-bold text-gray-900">
              Pedido #{pedido.id}
            </span>
          </div>
          <p className="text-sm text-gray-600">{pedido.pizzeria_nombre}</p>
          <p className="text-xs text-gray-500">
            {new Date(pedido.created_at).toLocaleString('es-DO', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>

        <div className="text-right">
          <div className={`inline-flex items-center space-x-2 px-3 py-2 rounded-full bg-${config.color}-100`}>
            <IconComponent className={`w-5 h-5 text-${config.color}-700`} />
            <span className={`font-medium text-${config.color}-800`}>
              {config.label}
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-2">{config.descripcion}</p>
        </div>
      </div>

      {/* Barra de progreso */}
      <div className="mb-4">
        <div className="flex justify-between mb-2">
          <span className="text-xs text-gray-600">Nuevo</span>
          <span className="text-xs text-gray-600">Preparando</span>
          <span className="text-xs text-gray-600">Listo</span>
          <span className="text-xs text-gray-600">En Camino</span>
          <span className="text-xs text-gray-600">Entregado</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full bg-${config.color}-500 transition-all duration-500`}
            style={{
              width: 
                pedido.estado === 'nuevo' ? '20%' :
                pedido.estado === 'preparando' ? '40%' :
                pedido.estado === 'listo' ? '60%' :
                pedido.estado === 'en_camino' ? '80%' :
                pedido.estado === 'entregado' ? '100%' : '0%'
            }}
          />
        </div>
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold text-gray-900">
              RD${pedido.total.toFixed(2)}
            </p>
          </div>

          <button
            onClick={() => navigate(`/pedido/${pedido.id}`)}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 font-medium transition-colors"
          >
            <Eye className="w-5 h-5" />
            <span>Ver Detalles</span>
          </button>
        </div>
      </div>
    </div>
  );
}
