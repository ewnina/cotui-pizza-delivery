import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPizzeriaProfile, updatePizzeriaProfile } from '../../services/pizzeriaApi';
import { usePizzeriaAuthStore } from '../../store/usePizzeriaStore';
import { ArrowLeft, Save, Building, Phone, MapPin, Clock } from 'lucide-react';

export default function PizzeriaPerfil() {
  const navigate = useNavigate();
  const { pizzeria, updatePizzeria } = usePizzeriaAuthStore();
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    telefono: '',
    direccion: '',
    tiempo_prep: 30
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!pizzeria) {
      navigate('/pizzeria/login');
      return;
    }
    loadProfile();
  }, [pizzeria]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await getPizzeriaProfile();
      setFormData({
        nombre: response.data.nombre || '',
        descripcion: response.data.descripcion || '',
        telefono: response.data.telefono || '',
        direccion: response.data.direccion || '',
        tiempo_prep: response.data.tiempo_prep || 30
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      await updatePizzeriaProfile(formData);
      updatePizzeria({ ...pizzeria, ...formData });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Error al actualizar perfil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
          <p className="text-gray-600">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/pizzeria/dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Perfil de la Pizzería
              </h1>
              <p className="text-sm text-gray-600">
                Actualiza la información de tu negocio
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="card">
          {/* Success message */}
          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              ✅ Perfil actualizado exitosamente
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Building className="w-4 h-4 inline mr-2" />
                Nombre del Negocio *
              </label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                className="input-field"
                required
              />
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción
              </label>
              <textarea
                value={formData.descripcion}
                onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                className="input-field"
                rows="3"
                placeholder="Describe tu pizzería..."
              />
              <p className="text-xs text-gray-500 mt-1">
                Esta descripción aparece en el catálogo para los clientes
              </p>
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Teléfono de Contacto
              </label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                className="input-field"
                placeholder="809-555-1234"
              />
            </div>

            {/* Dirección */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Dirección
              </label>
              <input
                type="text"
                value={formData.direccion}
                onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                className="input-field"
                placeholder="Calle Principal #123, Cotuí"
              />
            </div>

            {/* Tiempo de preparación */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2" />
                Tiempo de Preparación Promedio (minutos)
              </label>
              <input
                type="number"
                min="10"
                max="120"
                value={formData.tiempo_prep}
                onChange={(e) => setFormData({...formData, tiempo_prep: parseInt(e.target.value)})}
                className="input-field"
              />
              <p className="text-xs text-gray-500 mt-1">
                Tiempo estimado que toma preparar un pedido típico
              </p>
            </div>

            {/* Botones */}
            <div className="flex space-x-3 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-5 h-5 inline mr-2" />
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/pizzeria/dashboard')}
                className="btn-secondary flex-1"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>

        {/* Info adicional */}
        <div className="mt-6 card bg-blue-50 border-blue-200">
          <h3 className="font-bold text-blue-900 mb-2">
            ℹ️ Información Importante
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Los cambios se reflejan inmediatamente para los clientes</li>
            <li>• El tiempo de preparación ayuda a los clientes a planificar sus pedidos</li>
            <li>• Mantén tu información actualizada para mejor experiencia</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
