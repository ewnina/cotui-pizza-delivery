import React, { useEffect, useState } from 'react';
import { 
  getProductos, 
  updateProducto, 
  deleteProducto, 
  toggleProductoStatus 
} from '../../services/adminApi';
import AdminNav from '../../components/admin/AdminNav';
import { 
  Package, Edit2, Trash2, Power, Search, 
  Store, DollarSign, X, Save 
} from 'lucide-react';

export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    categoria: 'pizza'
  });

  useEffect(() => {
    loadProductos();
  }, []);

  const loadProductos = async () => {
    try {
      setLoading(true);
      const response = await getProductos();
      setProductos(response.data);
    } catch (err) {
      console.error(err);
      alert('Error al cargar productos');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (producto) => {
    setFormData({
      nombre: producto.nombre,
      descripcion: producto.descripcion || '',
      precio: producto.precio,
      categoria: producto.categoria
    });
    setEditingId(producto.id);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    try {
      await updateProducto(editingId, formData);
      loadProductos();
      resetForm();
    } catch (err) {
      console.error(err);
      alert('Error al actualizar producto');
    }
  };

  const handleToggle = async (id) => {
    try {
      await toggleProductoStatus(id);
      loadProductos();
    } catch (err) {
      console.error(err);
      alert('Error al cambiar estado');
    }
  };

  const handleDelete = async (id, nombre) => {
    if (!confirm(`¿Eliminar producto "${nombre}"?`)) return;
    
    try {
      await deleteProducto(id);
      loadProductos();
    } catch (err) {
      console.error(err);
      alert('Error al eliminar producto');
    }
  };

  const resetForm = () => {
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      categoria: 'pizza'
    });
    setEditingId(null);
  };

  const filteredProductos = productos.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.pizzeria_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <AdminNav />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
            <p className="text-gray-400">Cargando productos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <AdminNav />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Gestión de Productos
          </h1>
          <p className="text-gray-400">
            {filteredProductos.length} producto{filteredProductos.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Búsqueda */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar productos..."
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Formulario de Edición */}
        {editingId && (
          <div className="bg-gray-800 rounded-lg p-6 mb-6 border border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white">Editar Producto</h3>
              <button
                onClick={resetForm}
                className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nombre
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
                  Precio
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.precio}
                  onChange={(e) => setFormData({...formData, precio: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Categoría
                </label>
                <select
                  value={formData.categoria}
                  onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                >
                  <option value="pizza">Pizza</option>
                  <option value="bebida">Bebida</option>
                  <option value="entrada">Entrada</option>
                  <option value="postre">Postre</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  rows="2"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  <Save className="w-5 h-5" />
                  <span>Guardar Cambios</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Productos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProductos.map((producto) => (
            <div key={producto.id} className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-white mb-1">
                    {producto.nombre}
                  </h3>
                  <div className="flex items-center text-sm text-gray-400">
                    <Store className="w-4 h-4 mr-1" />
                    {producto.pizzeria_nombre}
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  producto.disponible 
                    ? 'bg-green-900/50 text-green-300' 
                    : 'bg-red-900/50 text-red-300'
                }`}>
                  {producto.disponible ? 'Disponible' : 'No disponible'}
                </span>
              </div>

              {/* Descripción */}
              {producto.descripcion && (
                <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                  {producto.descripcion}
                </p>
              )}

              {/* Info */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-700">
                <div className="flex items-center text-gray-300">
                  <DollarSign className="w-5 h-5 mr-1 text-green-500" />
                  <span className="text-2xl font-bold">
                    {producto.precio.toFixed(2)}
                  </span>
                </div>
                <span className="px-3 py-1 bg-purple-900/50 text-purple-300 rounded-full text-xs font-medium">
                  {producto.categoria}
                </span>
              </div>

              {/* Acciones */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleToggle(producto.id)}
                  className={`flex-1 flex items-center justify-center space-x-2 px-3 py-2 rounded-lg font-medium transition-colors ${
                    producto.disponible
                      ? 'bg-yellow-900/50 text-yellow-300 hover:bg-yellow-900/70'
                      : 'bg-green-900/50 text-green-300 hover:bg-green-900/70'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span className="text-sm">{producto.disponible ? 'Desactivar' : 'Activar'}</span>
                </button>

                <button
                  onClick={() => handleEdit(producto)}
                  className="p-2 bg-blue-900/50 text-blue-300 hover:bg-blue-900/70 rounded-lg"
                >
                  <Edit2 className="w-5 h-5" />
                </button>

                <button
                  onClick={() => handleDelete(producto.id, producto.nombre)}
                  className="p-2 bg-red-900/50 text-red-300 hover:bg-red-900/70 rounded-lg"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredProductos.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-24 h-24 text-gray-700 mx-auto mb-4" />
            <p className="text-xl text-gray-400">
              {searchTerm ? 'No se encontraron productos' : 'No hay productos registrados'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
