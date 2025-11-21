import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  getPizzerias, 
  createPizzeria, 
  updatePizzeria, 
  deletePizzeria,
  togglePizzeriaStatus,
  getStats 
} from '../../services/adminApi';
import { useAdminAuthStore } from '../../store/useAdminStore';
import { 
  Shield, LogOut, Plus, Edit2, Trash2, Power, 
  Store, Package, ShoppingCart, Users, X, Save
} from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { admin, logout } = useAdminAuthStore();
  const [pizzerias, setPizzerias] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
    direccion: '',
    descripcion: '',
    tiempo_prep: 30
  });

  useEffect(() => {
    if (!admin) {
      navigate('/admin/login');
      return;
    }
    loadData();
  }, [admin, navigate]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pizzeriasRes, statsRes] = await Promise.all([
        getPizzerias(),
        getStats()
      ]);
      setPizzerias(pizzeriasRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updatePizzeria(editingId, formData);
      } else {
        await createPizzeria(formData);
      }
      
      loadData();
      resetForm();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error al guardar pizzería');
    }
  };

  const handleEdit = (pizzeria) => {
    setFormData({
      nombre: pizzeria.nombre,
      email: pizzeria.email,
      password: '',
      telefono: pizzeria.telefono || '',
      direccion: pizzeria.direccion || '',
      descripcion: pizzeria.descripcion || '',
      tiempo_prep: pizzeria.tiempo_prep || 30
    });
    setEditingId(pizzeria.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta pizzería? Esta acción no se puede deshacer.')) return;
    
    try {
      await deletePizzeria(id);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error al eliminar pizzería');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await togglePizzeriaStatus(id);
      loadData();
    } catch (err) {
      console.error(err);
      alert('Error al cambiar estado');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      email: '',
      password: '',
      telefono: '',
      direccion: '',
      descripcion: '',
      tiempo_prep: 30
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
          <p className="text-gray-400">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-red-500" />
              <div>
                <h1 className="text-xl font-bold text-white">
                  Panel de Administración
                </h1>
                <p className="text-sm text-gray-400">Cotuí Fast Food</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-400 hover:text-red-400 font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      {/* Stats */}
      {stats && (
        <div className="bg-gray-800 border-b border-gray-700">
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                icon={Store}
                label="Pizzerías"
                value={stats.pizzerias.total}
                subtitle={`${stats.pizzerias.activas} activas`}
                color="red"
              />
              <StatCard
                icon={Package}
                label="Productos"
                value={stats.productos.total}
                subtitle="disponibles"
                color="blue"
              />
              <StatCard
                icon={ShoppingCart}
                label="Pedidos"
                value={stats.pedidos.total}
                subtitle={`${stats.pedidos.activos} activos`}
                color="purple"
              />
              <StatCard
                icon={Users}
                label="Clientes"
                value={stats.clientes.total}
                subtitle="registrados"
                color="green"
              />
            </div>
          </div>
        </div>
      )}

      {/* Contenido */}
      <div className="container mx-auto px-4 py-8">
        {/* Header con botón */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-white">Gestión de Pizzerías</h2>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Nueva Pizzería</span>
          </button>
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="bg-gray-800 rounded-lg p-6 mb-8 border border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">
                {editingId ? 'Editar Pizzería' : 'Nueva Pizzería'}
              </h3>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    required
                    disabled={editingId}
                  />
                </div>

                {!editingId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Contraseña *
                    </label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formData.telefono}
                    onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Dirección
                </label>
                <input
                  type="text"
                  value={formData.direccion}
                  onChange={(e) => setFormData({...formData, direccion: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  rows="3"
                />
              </div>

              <div className="flex space-x-3">
                <button
                  type="submit"
                  className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  <Save className="w-5 h-5" />
                  <span>Guardar</span>
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de pizzerías */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pizzerias.map(pizzeria => (
            <div key={pizzeria.id} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">
                    {pizzeria.nombre}
                  </h3>
                  <p className="text-sm text-gray-400">{pizzeria.email}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  pizzeria.activo 
                    ? 'bg-green-900/50 text-green-300' 
                    : 'bg-red-900/50 text-red-300'
                }`}>
                  {pizzeria.activo ? 'Activa' : 'Inactiva'}
                </span>
              </div>

              {pizzeria.telefono && (
                <p className="text-sm text-gray-400 mb-2">📱 {pizzeria.telefono}</p>
              )}

              {pizzeria.direccion && (
                <p className="text-sm text-gray-400 mb-4">📍 {pizzeria.direccion}</p>
              )}

              <div className="flex space-x-2">
                <button
                  onClick={() => handleToggleStatus(pizzeria.id)}
                  className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors ${
                    pizzeria.activo
                      ? 'bg-yellow-900/50 text-yellow-300 hover:bg-yellow-900/70'
                      : 'bg-green-900/50 text-green-300 hover:bg-green-900/70'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>{pizzeria.activo ? 'Desactivar' : 'Activar'}</span>
                </button>

                <button
                  onClick={() => handleEdit(pizzeria)}
                  className="p-2 bg-blue-900/50 text-blue-300 hover:bg-blue-900/70 rounded-lg"
                >
                  <Edit2 className="w-5 h-5" />
                </button>

                <button
                  onClick={() => handleDelete(pizzeria.id)}
                  className="p-2 bg-red-900/50 text-red-300 hover:bg-red-900/70 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {pizzerias.length === 0 && (
          <div className="text-center py-12">
            <Store className="w-24 h-24 text-gray-700 mx-auto mb-4" />
            <p className="text-xl text-gray-400">No hay pizzerías registradas</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtitle, color }) {
  const colors = {
    red: 'bg-red-900/50 text-red-300',
    blue: 'bg-blue-900/50 text-blue-300',
    purple: 'bg-purple-900/50 text-purple-300',
    green: 'bg-green-900/50 text-green-300'
  };

  return (
    <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{label}</span>
        <Icon className={`w-6 h-6 ${colors[color]}`} />
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-gray-500">{subtitle}</div>
    </div>
  );
}
