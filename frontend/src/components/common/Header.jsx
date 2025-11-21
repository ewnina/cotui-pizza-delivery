import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore, useCarritoStore } from '../../store/useStore';
import { ShoppingCart, User, LogOut, Pizza, Menu, X, Package } from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { items } = useCarritoStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const itemCount = items.reduce((sum, item) => sum + item.cantidad, 0);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Pizza className="w-8 h-8 text-primary-600" />
            <span className="text-xl font-bold text-gray-900">
              Cotuí Fast Food
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              to="/" 
              className="text-gray-700 hover:text-primary-600 font-medium transition-colors"
            >
              Inicio
            </Link>

            {isAuthenticated && (
              <Link 
                to="/mis-pedidos" 
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 font-medium transition-colors"
              >
                <Package className="w-5 h-5" />
                <span>Mis Pedidos</span>
              </Link>
            )}

            <Link 
              to="/carrito" 
              className="relative flex items-center space-x-2 text-gray-700 hover:text-primary-600 font-medium transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-gray-700">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{user?.nombre}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <Link to="/login" className="btn-primary">
                Iniciar Sesión
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            {menuOpen ? (
              <X className="w-6 h-6 text-gray-700" />
            ) : (
              <Menu className="w-6 h-6 text-gray-700" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="md:hidden border-t py-4 space-y-4">
            <Link 
              to="/" 
              onClick={() => setMenuOpen(false)}
              className="block text-gray-700 hover:text-primary-600 font-medium"
            >
              Inicio
            </Link>

            {isAuthenticated && (
              <Link 
                to="/mis-pedidos" 
                onClick={() => setMenuOpen(false)}
                className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 font-medium"
              >
                <Package className="w-5 h-5" />
                <span>Mis Pedidos</span>
              </Link>
            )}

            <Link 
              to="/carrito" 
              onClick={() => setMenuOpen(false)}
              className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 font-medium"
            >
              <ShoppingCart className="w-6 h-6" />
              <span>Carrito ({itemCount})</span>
            </Link>

            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2 text-gray-700 py-2">
                  <User className="w-5 h-5" />
                  <span className="font-medium">{user?.nombre}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium w-full"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Cerrar Sesión</span>
                </button>
              </>
            ) : (
              <Link 
                to="/login" 
                onClick={() => setMenuOpen(false)}
                className="btn-primary block text-center"
              >
                Iniciar Sesión
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
