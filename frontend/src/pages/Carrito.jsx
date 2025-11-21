import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCarritoStore, useAuthStore } from '../store/useStore';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function Carrito() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const {
    items,
    updateCantidad,
    removeItem,
    clearCarrito,
    getSubtotal,
    getCostoDelivery,
    getTotalConDelivery
  } = useCarritoStore();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/checkout');
      return;
    }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Tu carrito está vacío
          </h2>
          <p className="text-gray-600 mb-6">
            Agrega algunos productos para continuar
          </p>
          <button
            onClick={() => navigate('/')}
            className="btn-primary"
          >
            Ver Pizzerías
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Seguir comprando
        </button>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Tu Carrito
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de productos */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div key={item.id} className="card flex items-center">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">
                    {item.nombre}
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    RD${item.precio.toFixed(2)} c/u
                  </p>
                  
                  {/* Controles de cantidad */}
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => updateCantidad(item.id, item.cantidad - 1)}
                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-semibold w-8 text-center">
                      {item.cantidad}
                    </span>
                    <button
                      onClick={() => updateCantidad(item.id, item.cantidad + 1)}
                      className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => removeItem(item.id)}
                      className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                
                <div className="text-right ml-4">
                  <p className="text-xl font-bold text-gray-900">
                    RD${(item.precio * item.cantidad).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}

            <button
              onClick={clearCarrito}
              className="text-red-600 hover:text-red-700 font-medium flex items-center"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Vaciar carrito
            </button>
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Resumen del Pedido
              </h2>
              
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
                onClick={handleCheckout}
                className="w-full btn-primary py-4 text-lg"
              >
                Proceder al Pago
              </button>
              
              <p className="text-xs text-gray-500 text-center mt-4">
                Pago en efectivo al recibir
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
