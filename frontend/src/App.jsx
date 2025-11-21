import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/useStore';
import { usePizzeriaAuthStore } from './store/usePizzeriaStore';
import { useDeliveryAuthStore } from './store/useDeliveryStore';
import { useAdminAuthStore } from './store/useAdminStore';

// Layout
import Header from './components/common/Header';

// Pages - Cliente
import Home from './pages/Home';
import Pizzeria from './pages/Pizzeria';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import Checkout from './pages/Checkout';
import PedidoTracking from './pages/PedidoTracking';
import MisPedidos from './pages/MisPedidos';

// Pages - Pizzería
import PizzeriaLogin from './pages/pizzeria/PizzeriaLogin';
import PizzeriaDashboard from './pages/pizzeria/PizzeriaDashboard';
import PizzeriaProductos from './pages/pizzeria/PizzeriaProductos';
import PizzeriaPerfil from './pages/pizzeria/PizzeriaPerfil';

// Pages - Delivery
import Delivery from './pages/Delivery';
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';

// Pages - Admin
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

// Protected Route Component para Clientes
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

// Protected Route Component para Pizzerías
function ProtectedPizzeriaRoute({ children }) {
  const { isAuthenticated } = usePizzeriaAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/panel-pizzeria/login" replace />;
  }
  
  return children;
}

// Protected Route Component para Delivery
function ProtectedDeliveryRoute({ children }) {
  const { isAuthenticated } = useDeliveryAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/delivery" replace />;
  }
  
  return children;
}

// Protected Route Component para Admin
function ProtectedAdminRoute({ children }) {
  const { isAuthenticated } = useAdminAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          {/* Rutas públicas sin header */}
          <Route path="/login" element={<Login />} />
          
          {/* Rutas de pizzería */}
          <Route path="/panel-pizzeria/login" element={<PizzeriaLogin />} />
          <Route path="/panel-pizzeria/dashboard" element={
            <ProtectedPizzeriaRoute>
              <PizzeriaDashboard />
            </ProtectedPizzeriaRoute>
          } />
          <Route path="/panel-pizzeria/productos" element={
            <ProtectedPizzeriaRoute>
              <PizzeriaProductos />
            </ProtectedPizzeriaRoute>
          } />
          <Route path="/panel-pizzeria/perfil" element={
            <ProtectedPizzeriaRoute>
              <PizzeriaPerfil />
            </ProtectedPizzeriaRoute>
          } />
          
          {/* Rutas de delivery */}
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/delivery/dashboard" element={
            <ProtectedDeliveryRoute>
              <DeliveryDashboard />
            </ProtectedDeliveryRoute>
          } />
          
          {/* Rutas de admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          } />
          
          {/* Rutas con header de cliente */}
          <Route path="/*" element={
            <>
              <Header />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/pizzeria/:id" element={<Pizzeria />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/pedido/:id" element={<PedidoTracking />} />
                
                {/* Rutas protegidas para clientes */}
                <Route 
                  path="/mis-pedidos" 
                  element={
                    <ProtectedRoute>
                      <MisPedidos />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/checkout" 
                  element={
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  } 
                />
              </Routes>
            </>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
