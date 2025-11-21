import React, { useEffect, useState } from 'react';
import { getPedidos, updatePedidoEstado, deletePedido } from '../../services/adminApi';
import AdminNav from '../../components/admin/AdminNav';
import { 
  ShoppingCart, Search, Trash2, User, Store, 
  Phone, DollarSign, Calendar, Filter, ChevronDown
} from 'lucide-react';

const ESTADOS = [
  { value: 'todos', label: 'Todos', color: 'gray' },
  { value: 'nuevo', label: 'Nuevo', color: 'blue' },
  { value: 'preparando', label: 'Preparando', color: 'yellow' },
  { value: 'listo', label: 'Listo', color: 'purple' },
  { value: 'en_camino', label: 'En Camino', color: 'indigo' },
  { value: 'entregado', label: 'Entregado', color: 'green' },
  { value: 'cancelado', label: 'Cancelado', color: 'red' }
];

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadPedidos();
  }, []);

  const loadPedidos = async () => {
    try {
      setLoading(true);
      const response = await getPedidos();
      setPedidos(response.data);
    } catch (err) {
      console.error(err);
      alert('Error al cargar pedidos');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEstado = async (id, estado) => {
    try {
      await updatePedidoEstado(id, estado);
      loadPedidos();
    } catch (err) {
      console.error(err);
      alert('Error al cambiar estado');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(`¿Eliminar pedido #${id}? Esta acción no se puede deshacer.`)) return;
    
    try {
      await deletePedido(id);
      loadPedidos();
    } catch (err) {
      console.error(err);
      alert('Error al eliminar pedido');
    }
  };

  const filteredPedidos = pedidos.filter(p => {
    const matchSearch = 
      p.id.toString().includes(searchTerm) ||
      p.cliente_nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.pizzeria_nombre.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchEstado = filtroEstado === 'todos' || p.estado === filtroEstado;
    
    return matchSearch && matchEstado;
  });

  const getEstadoColor = (estado) => {
    const estadoObj = ESTADOS.find(e => e.value === estado);
    return estadoObj ? estadoObj.color : 'gray';
  };

  const stats = {
    total: pedidos.length,
    nuevos: pedidos.filter(p => p.estado === 'nuevo').length,
    activos: pedidos.filter(p => ['preparando', 'listo', 'en_camino'].includes(p.estado)).length,
    entregados: pedidos.filter(p => p.estado === 'entregado').length,
    cancelados: pedidos.filter(p => p.estado === 'cancelado').length
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <AdminNav />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
            <p className="text-gray-400">Cargando pedidos...</p>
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
            Gestión de Pedidos
          </h1>
          <p className="text-gray-400">
            {filteredPedidos.length} pedido{filteredPedidos.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <StatCard label="Total" value={stats.total} color="gray" />
          <StatCard label="Nuevos" value={stats.nuevos} color="blue" />
          <StatCard label="Activos" value={stats.activos} color="yellow" />
          <StatCard label="Entregados" value={stats.entregados} color="green" />
          <StatCard label="Cancelados" value={stats.cancelados} color="red" />
        </div>

        {/* Filtros */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Búsqueda */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por ID, cliente o pizzería..."
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {/* Filtro por estado */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white appearance-none focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              {ESTADOS.map(estado => (
                <option key={estado.value} value={estado.value}>
                  {estado.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Lista de Pedidos */}
        <div className="space-y-4">
          {filteredPedidos.map((pedido) => (
            <div key={pedido.id} className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
              {/* Header del pedido */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <span className="text-2xl font-bold text-purple-400">
                      #{pedido.id}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium bg-${getEstadoColor(pedido.estado)}-900/50 text-${getEstadoColor(pedido.estado)}-300`}>
                      {ESTADOS.find(e => e.value === pedido.estado)?.label || pedido.estado}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setExpandedId(expandedId === pedido.id ? null : pedido.id)}
                      className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm"
                    >
                      {expandedId === pedido.id ? 'Ver menos' : 'Ver más'}
                    </button>
                    <button
                      onClick={() => handleDelete(pedido.id)}
                      className="p-2 bg-red-900/50 text-red-300 hover:bg-red-900/70 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {/* Cliente */}
                  <div>
                    <div className="flex items-center text-sm text-gray-400 mb-1">
                      <User className="w-4 h-4 mr-2" />
                      Cliente
                    </div>
                    <div className="text-white font-medium">{pedido.cliente_nombre}</div>
                    <div className="flex items-center text-sm text-gray-400">
                      <Phone className="w-3 h-3 mr-1" />
                      {pedido.cliente_telefono}
                    </div>
                  </div>

                  {/* Pizzería */}
                  <div>
                    <div className="flex items-center text-sm text-gray-400 mb-1">
                      <Store className="w-4 h-4 mr-2" />
                      Pizzería
                    </div>
                    <div className="text-white font-medium">{pedido.pizzeria_nombre}</div>
                  </div>

                  {/* Total */}
                  <div>
                    <div className="flex items-center text-sm text-gray-400 mb-1">
                      <DollarSign className="w-4 h-4 mr-2" />
                      Total
                    </div>
                    <div className="text-2xl font-bold text-green-400">
                      RD${pedido.total.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Fecha */}
                <div className="flex items-center text-sm text-gray-400">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(pedido.created_at).toLocaleString('es-DO', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>

                {/* Cambiar Estado */}
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <label className="block text-sm text-gray-400 mb-2">
                    Cambiar estado:
                  </label>
                  <select
                    value={pedido.estado}
                    onChange={(e) => handleChangeEstado(pedido.id, e.target.value)}
                    className="px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    {ESTADOS.filter(e => e.value !== 'todos').map(estado => (
                      <option key={estado.value} value={estado.value}>
                        {estado.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Detalles expandidos */}
              {expandedId === pedido.id && (
                <div className="px-6 pb-6 bg-gray-750 border-t border-gray-700">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-300 mb-2">Detalles del Pedido</h4>
                      <div className="bg-gray-800 rounded p-3 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Subtotal:</span>
                          <span className="text-white">RD${pedido.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Delivery:</span>
                          <span className="text-white">RD${pedido.costo_delivery.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between font-bold border-t border-gray-700 pt-1">
                          <span className="text-gray-300">Total:</span>
                          <span className="text-green-400">RD${pedido.total.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {pedido.notas && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-300 mb-2">Notas</h4>
                        <div className="bg-gray-800 rounded p-3">
                          <p className="text-sm text-gray-400">{pedido.notas}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredPedidos.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="w-24 h-24 text-gray-700 mx-auto mb-4" />
            <p className="text-xl text-gray-400">
              {searchTerm || filtroEstado !== 'todos' 
                ? 'No se encontraron pedidos con estos filtros' 
                : 'No hay pedidos registrados'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className={`bg-${color}-900/30 border border-${color}-800/50 rounded-lg p-4`}>
      <p className={`text-sm text-${color}-400 mb-1`}>{label}</p>
      <p className={`text-3xl font-bold text-${color}-300`}>{value}</p>
    </div>
  );
}
