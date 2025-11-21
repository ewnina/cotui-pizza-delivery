import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPizzeriaById, getPizzeriaProductos } from '../services/api';
import { useCarritoStore } from '../store/useStore';
import Loading from '../components/common/Loading';
import { Plus, Minus, ShoppingCart, ArrowLeft } from 'lucide-react';

export default function Pizzeria() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pizzeria, setPizzeria] = useState(null);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState('pizza');
  const { addItem } = useCarritoStore();

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [pizzeriaRes, productosRes] = await Promise.all([
        getPizzeriaById(id),
        getPizzeriaProductos(id)
      ]);
      
      setPizzeria(pizzeriaRes.data);
      setProductos(productosRes.data);
      
      // Establecer categoría inicial si hay productos
      if (productosRes.data.length > 0) {
        const firstCategory = productosRes.data[0].categoria;
        setCategoriaActiva(firstCategory);
      }
    } catch (err) {
      console.error('Error cargando datos:', err);
      setError('Error al cargar la pizzería');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (producto) => {
    addItem(producto, 1);
  };

  if (loading) return <Loading />;
  
  if (error || !pizzeria) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Pizzería no encontrada
          </h2>
          <button onClick={() => navigate('/')} className="btn-primary">
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  const categorias = [...new Set(productos.map(p => p.categoria))];
  const productosFiltrados = productos.filter(p => p.categoria === categoriaActiva);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header de Pizzería */}
      <div className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-gray-600 hover:text-primary-600 mb-4"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Volver
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900">{pizzeria.nombre}</h1>
          <p className="text-gray-600 mt-2">{pizzeria.descripcion}</p>
        </div>
      </div>

      {/* Categorías */}
      {categorias.length > 0 && (
        <div className="bg-white border-b sticky top-16 z-40">
          <div className="container mx-auto px-4">
            <div className="flex space-x-4 overflow-x-auto py-4">
              {categorias.map(categoria => (
                <button
                  key={categoria}
                  onClick={() => setCategoriaActiva(categoria)}
                  className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${
                    categoriaActiva === categoria
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {categoria.charAt(0).toUpperCase() + categoria.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Productos */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productosFiltrados.map(producto => (
            <ProductoCard
              key={producto.id}
              producto={producto}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>

        {productosFiltrados.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">No hay productos en esta categoría</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ProductoCard({ producto, onAddToCart }) {
  const [cantidad, setCantidad] = useState(1);
  const [agregado, setAgregado] = useState(false);

  const handleAdd = () => {
    onAddToCart({ ...producto, cantidad });
    setAgregado(true);
    setTimeout(() => setAgregado(false), 2000);
  };

  return (
    <div className="card">
      {producto.imagen_url && (
        <img
          src={producto.imagen_url}
          alt={producto.nombre}
          className="w-full h-48 object-cover rounded-lg mb-4"
        />
      )}
      
      <h3 className="text-lg font-bold text-gray-900 mb-2">
        {producto.nombre}
      </h3>
      
      {producto.descripcion && (
        <p className="text-sm text-gray-600 mb-4">
          {producto.descripcion}
        </p>
      )}
      
      <div className="flex items-center justify-between mb-4">
        <span className="text-2xl font-bold text-primary-600">
          RD${producto.precio.toFixed(2)}
        </span>
        
        {/* Selector de cantidad */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setCantidad(Math.max(1, cantidad - 1))}
            className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-semibold w-8 text-center">{cantidad}</span>
          <button
            onClick={() => setCantidad(cantidad + 1)}
            className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <button
        onClick={handleAdd}
        disabled={agregado}
        className={`w-full flex items-center justify-center space-x-2 py-3 rounded-lg font-medium transition-colors ${
          agregado
            ? 'bg-green-500 text-white'
            : 'bg-primary-600 text-white hover:bg-primary-700'
        }`}
      >
        <ShoppingCart className="w-5 h-5" />
        <span>{agregado ? '¡Agregado!' : 'Agregar al Carrito'}</span>
      </button>
    </div>
  );
}
