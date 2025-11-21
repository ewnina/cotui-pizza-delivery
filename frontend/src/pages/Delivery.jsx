import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginDelivery } from '../services/deliveryApi';
import { useDeliveryAuthStore } from '../store/useDeliveryStore';
import { Truck, Phone, Lock } from 'lucide-react';

export default function Delivery() {
  const [formData, setFormData] = useState({
    telefono: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useDeliveryAuthStore();

  const handleChange = (e) => {
    let value = e.target.value;
    
    // Si es el campo de teléfono, quitar guiones automáticamente
    if (e.target.name === 'telefono') {
      value = value.replace(/[-\s]/g, '');
    }
    
    setFormData({
      ...formData,
      [e.target.name]: value
    });
    setError('');
  };

  // Formatear teléfono para mostrar (solo visual)
  const formatTelefono = (tel) => {
    if (!tel) return '';
    const cleaned = tel.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Enviar teléfono sin guiones
    const telefonoSinGuiones = formData.telefono.replace(/[-\s]/g, '');

    try {
      const response = await loginDelivery({
        telefono: telefonoSinGuiones,
        password: formData.password
      });
      login(response.data.token, response.data.delivery);
      navigate('/delivery/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-600 rounded-full mb-4">
            <Truck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Panel de Delivery
          </h1>
          <p className="text-gray-600 mt-2">
            Gestiona tus entregas en Cotuí
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-medium text-blue-900 mb-2">
              Credenciales de prueba:
            </p>
            <div className="text-xs text-blue-800 space-y-1">
              <p>📱 8091111111 / delivery123</p>
              <p>📱 8092222222 / delivery123</p>
              <p>📱 8093333333 / delivery123</p>
            </div>
            <p className="text-xs text-blue-700 mt-2">
              💡 Ingresa solo números, sin guiones
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="8099999999"
                  maxLength="10"
                  required
                />
              </div>
              {formData.telefono && (
                <p className="text-xs text-gray-500 mt-1">
                  Formato: {formatTelefono(formData.telefono)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            ¿Eres cliente?{' '}
            <button
              onClick={() => navigate('/')}
              className="text-primary-600 font-medium hover:text-primary-700"
            >
              Ir a la tienda
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
