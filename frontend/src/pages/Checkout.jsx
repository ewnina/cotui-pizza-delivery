import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useCarritoStore, usePedidoStore } from '../store/useStore';
import { getDireccionesByCliente, addDireccion, createPedido } from '../services/api';
import { MapPin, Plus, ArrowLeft } from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { cliente } = useAuthStore();
  const { items, pizzeria, clearCarrito, getSubtotal, getCostoDelivery, getTotalConDelivery } = useCarritoStore();
  const { setPedidoActual } = usePedidoStore();
  
  const [direcciones, setDirecciones] = useState([]);
  const [direccionSeleccionada, setDireccionSeleccionada] = useState(null);
  const [mostrarFormDireccion, setMostrarFormDireccion] = useState(false);
  const [notas, setNotas] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [nuevaDireccion, setNuevaDireccion] = useState({
    calle: '',
    numero: '',
    sector: '',
    referencia: ''
  });

  useEffect(() => {
    if (!cliente) {
      navigate('/login?redirect=/checkout');
      return;
    }
    loadDirecciones();
  }, [cliente]);

  const loadDirecciones = async () => {
    try {
      const response = await getDireccionesByCliente(cliente.id);
      setDirecciones(response.data);
      
      // Seleccionar la principal por defecto
      const principal = response.data.find(d => d.principal);
      if (principal) {
        setDireccionSeleccionada(principal.id);
      } else if (response.data.length > 0) {
        setDireccionSeleccionada(response.data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddDireccion = async (e) => {
    e.preventDefault();
    try {
      await addDireccion({
        cliente_id: cliente.id,
        ...nuevaDireccion
      });
      
      await loadDirecciones();
      setMostrarFormDireccion(false);
      setNuevaDireccion({ calle: '', numero: '', sector: '', referencia: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmarPedido = async () => {
    if (!direccionSeleccionada) {
      alert('Por favor selecciona una dirección de entrega');
      return;
    }

    try {
      setLoading(true);
      
      const pedidoData = {
        cliente_id: cliente.id,
        pizzeria_id: pizzeria.id,
        direccion_id: direccionSeleccionada,
        subtotal: getSubtotal(),
        costo_delivery: getCostoDelivery(),
        total: getTotalConDelivery(),
        notas: notas,
        items: items.map(item => ({
          producto_id: item.id,
          cantidad: item.cantidad,
          precio_unitario: item.precio
        }))
      };

      const response = await createPedido(pedidoData);

      //console.log(response)
      
      // Guardar pedido y limpiar carrito
      setPedidoActual({ id: response.data.pedido_id, ...pedidoData });
      clearCarrito();
      
      // Ir a página de tracking
      navigate(`/pedido/${response.data.pedido_id}`);
    } catch (err) {
      console.error(err);
      alert('Error al crear el pedido');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
   // navigate('/');
  //  return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/carrito')}
          className="flex items-center text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Volver al carrito
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Confirmar Pedido
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulario */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dirección de entrega */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  Dirección de Entrega
                </h2>
                <button
                  onClick={() => setMostrarFormDireccion(!mostrarFormDireccion)}
                  className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
                >
                  <Plus className="w-5 h-5 mr-1" />
                  Nueva
                </button>
              </div>

              {/* Lista de direcciones */}
              {direcciones.length > 0 && (
                <div className="space-y-3 mb-4">
                  {direcciones.map(dir => (
                    <label
                      key={dir.id}
                      className={`block p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                        direccionSeleccionada === dir.id
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="direccion"
                        value={dir.id}
                        checked={direccionSeleccionada === dir.id}
                        onChange={() => setDireccionSeleccionada(dir.id)}
                        className="sr-only"
                      />
                      <div className="flex items-start">
                        <MapPin className="w-5 h-5 text-primary-600 mr-3 mt-1" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {dir.calle} {dir.numero && `#${dir.numero}`}
                          </p>
                          {dir.sector && (
                            <p className="text-sm text-gray-600">{dir.sector}</p>
                          )}
                          {dir.referencia && (
                            <p className="text-sm text-gray-500 mt-1">{dir.referencia}</p>
                          )}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              {/* Formulario nueva dirección */}
              {mostrarFormDireccion && (
                <form onSubmit={handleAddDireccion} className="space-y-4 border-t pt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Calle *
                    </label>
                    <input
                      type="text"
                      value={nuevaDireccion.calle}
                      onChange={(e) => setNuevaDireccion({...nuevaDireccion, calle: e.target.value})}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Número
                      </label>
                      <input
                        type="text"
                        value={nuevaDireccion.numero}
                        onChange={(e) => setNuevaDireccion({...nuevaDireccion, numero: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Sector
                      </label>
                      <input
                        type="text"
                        value={nuevaDireccion.sector}
                        onChange={(e) => setNuevaDireccion({...nuevaDireccion, sector: e.target.value})}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Punto de referencia
                    </label>
                    <input
                      type="text"
                      value={nuevaDireccion.referencia}
                      onChange={(e) => setNuevaDireccion({...nuevaDireccion, referencia: e.target.value})}
                      className="input-field"
                      placeholder="Ej: Casa amarilla, al lado del colmado"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button type="submit" className="btn-primary">
                      Guardar Dirección
                    </button>
                    <button
                      type="button"
                      onClick={() => setMostrarFormDireccion(false)}
                      className="btn-secondary"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Notas adicionales */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Notas Adicionales (Opcional)
              </h2>
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Ej: Sin cebolla, timbre roto, etc."
              />
            </div>
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Resumen del Pedido
              </h2>

              {/* Items */}
              <div className="space-y-3 mb-6 border-b pb-4">
                {items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.cantidad}x {item.nombre}
                    </span>
                    <span className="font-medium">
                      RD${(item.precio * item.cantidad).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Totales */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>RD${getSubtotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery</span>
                  <span>RD${getCostoDelivery().toFixed(2)}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-xl font-bold text-gray-900">
                  <span>Total</span>
                  <span>RD${getTotalConDelivery().toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleConfirmarPedido}
                disabled={loading || !direccionSeleccionada}
                className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Procesando...' : 'Confirmar Pedido'}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                💵 Pago en efectivo al recibir
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
