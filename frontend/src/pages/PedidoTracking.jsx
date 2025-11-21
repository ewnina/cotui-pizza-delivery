import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPedidoById } from '../services/api';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config/api';
import Loading from '../components/common/Loading';
import { 
  ArrowLeft, Phone, MapPin, Package, Clock, 
  CheckCircle, Truck, ChefHat, User, Store
} from 'lucide-react';

export default function PedidoTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pedido, setPedido] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    loadPedido();

    // WebSocket para actualizaciones en tiempo real
    const socketInstance = io(SOCKET_URL);
    setSocket(socketInstance);

    socketInstance.on('connect', () => {
      console.log('Conectado a tracking en tiempo real');
    });

    socketInstance.on('pedido_estado_actualizado', (data) => {
      if (data.pedidoId === parseInt(id)) {
        console.log('Estado actualizado:', data.estado);
        loadPedido();
      }
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [id]);

  const loadPedido = async () => {
    try {
      setLoading(true);
      const response = await getPedidoById(id);
      setPedido(response.data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Pedido no encontrado');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  if (error || !pedido) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {error || 'Pedido no encontrado'}
          </h2>
          <button onClick={() => navigate('/mis-pedidos')} className="btn-primary">
            Ver Mis Pedidos
          </button>
        </div>
      </div>
    );
  }

  const estadosTimeline = [
    { key: 'nuevo', label: 'Pedido Recibido', icon: Package },
    { key: 'preparando', label: 'En Preparación', icon: ChefHat },
    { key: 'listo', label: 'Listo para Entregar', icon: CheckCircle },
    { key: 'en_camino', label: 'En Camino', icon: Truck },
    { key: 'entregado', label: 'Entregado', icon: CheckCircle }
  ];

  const estadoIndex = estadosTimeline.findIndex(e => e.key === pedido.estado);
  const isCancelled = pedido.estado === 'cancelado';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm mb-6">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/mis-pedidos')}
            className="flex items-center text-gray-600 hover:text-primary-600 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver a Mis Pedidos
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            Pedido #{pedido.id}
          </h1>
          <p className="text-gray-600 mt-1">
            Realizado el {new Date(pedido.created_at).toLocaleString('es-DO', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Timeline de Estado */}
            {!isCancelled && (
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Estado del Pedido
                </h2>
                <div className="space-y-4">
                  {estadosTimeline.map((estado, index) => {
                    const IconComponent = estado.icon;
                    const isCompleted = index <= estadoIndex;
                    const isCurrent = index === estadoIndex;

                    return (
                      <div key={estado.key} className="flex items-start">
                        <div className="flex flex-col items-center mr-4">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                              isCompleted
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-200 text-gray-400'
                            } ${isCurrent ? 'ring-4 ring-primary-100' : ''}`}
                          >
                            <IconComponent className="w-5 h-5" />
                          </div>
                          {index < estadosTimeline.length - 1 && (
                            <div
                              className={`w-0.5 h-12 mt-2 transition-colors ${
                                isCompleted ? 'bg-primary-600' : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>
                        <div className="flex-1 pt-2">
                          <p
                            className={`font-medium ${
                              isCompleted ? 'text-gray-900' : 'text-gray-400'
                            }`}
                          >
                            {estado.label}
                          </p>
                          {isCurrent && (
                            <p className="text-sm text-primary-600 mt-1">
                              Estado actual
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cancelado */}
            {isCancelled && (
              <div className="card bg-red-50 border-red-200">
                <div className="flex items-center space-x-3 text-red-700">
                  <XCircle className="w-8 h-8" />
                  <div>
                    <h3 className="font-bold text-lg">Pedido Cancelado</h3>
                    <p className="text-sm">Este pedido ha sido cancelado</p>
                  </div>
                </div>
              </div>
            )}

            {/* Items del Pedido */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Productos
              </h2>
              <div className="space-y-3">
                {pedido.items?.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-3 border-b last:border-b-0"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {item.producto_nombre}
                      </p>
                      <p className="text-sm text-gray-600">
                        Cantidad: {item.cantidad} × RD${item.precio_unitario.toFixed(2)}
                      </p>
                      {item.notas && (
                        <p className="text-sm text-gray-500 mt-1">
                          Nota: {item.notas}
                        </p>
                      )}
                    </div>
                    <p className="font-bold text-gray-900">
                      RD${item.subtotal.toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Totales */}
              <div className="border-t mt-4 pt-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>RD${pedido.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span>RD${pedido.costo_delivery.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t">
                  <span>Total</span>
                  <span>RD${pedido.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Notas */}
            {pedido.notas && (
              <div className="card bg-yellow-50 border-yellow-200">
                <h3 className="font-bold text-yellow-900 mb-2">
                  Notas del Pedido
                </h3>
                <p className="text-yellow-800">{pedido.notas}</p>
              </div>
            )}
          </div>

          {/* Columna Lateral */}
          <div className="space-y-6">
            {/* Información de la Pizzería */}
            <div className="card">
              <div className="flex items-center space-x-3 mb-4">
                <Store className="w-6 h-6 text-primary-600" />
                <h2 className="text-lg font-bold text-gray-900">Pizzería</h2>
              </div>
              <p className="font-medium text-gray-900 mb-2">
                {pedido.pizzeria_nombre}
              </p>
              {pedido.pizzeria_telefono && (
                
               <a   href={`tel:${pedido.pizzeria_telefono}`}
                  className="flex items-center text-primary-600 hover:text-primary-700"
                >
                  <Phone className="w-4 h-4 mr-2" />
                  {pedido.pizzeria_telefono}
                </a>
              )}
            </div>

            {/* Dirección de Entrega */}
            <div className="card">
              <div className="flex items-center space-x-3 mb-4">
                <MapPin className="w-6 h-6 text-primary-600" />
                <h2 className="text-lg font-bold text-gray-900">
                  Dirección de Entrega
                </h2>
              </div>
              <p className="text-gray-900">{pedido.calle}</p>
              {pedido.sector && (
                <p className="text-sm text-gray-600 mt-1">{pedido.sector}</p>
              )}
              {pedido.referencia && (
                <p className="text-sm text-gray-500 mt-2">
                  📍 {pedido.referencia}
                </p>
              )}
            </div>

            {/* Información del Delivery (si está asignado) */}
            {pedido.delivery_nombre && (
              <div className="card bg-purple-50 border-purple-200">
                <div className="flex items-center space-x-3 mb-4">
                  <User className="w-6 h-6 text-purple-600" />
                  <h2 className="text-lg font-bold text-purple-900">
                    Tu Delivery
                  </h2>
                </div>
                <p className="font-medium text-purple-900 mb-2">
                  {pedido.delivery_nombre}
                </p>
                {pedido.delivery_telefono && (
                  
                  <a  href={`tel:${pedido.delivery_telefono}`}
                    className="flex items-center text-purple-700 hover:text-purple-800"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    {pedido.delivery_telefono}
                  </a>
                )}
              </div>
            )}

            {/* Tiempo Estimado */}
            {!isCancelled && pedido.estado !== 'entregado' && (
              <div className="card bg-blue-50 border-blue-200">
                <div className="flex items-center space-x-3">
                  <Clock className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-bold text-blue-900">
                      Tiempo Estimado
                    </h3>
                    <p className="text-sm text-blue-700">
                      {pedido.estado === 'nuevo' && '30-45 minutos'}
                      {pedido.estado === 'preparando' && '20-30 minutos'}
                      {pedido.estado === 'listo' && '10-15 minutos'}
                      {pedido.estado === 'en_camino' && '5-10 minutos'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
