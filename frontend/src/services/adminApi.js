import axios from 'axios';
import { API_URL } from '../config/api';

const adminApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

adminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

adminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginAdmin = (data) => adminApi.post('/admin/login', data);

// Pizzerías
export const getPizzerias = () => adminApi.get('/admin/pizzerias');
export const createPizzeria = (data) => adminApi.post('/admin/pizzerias', data);
export const updatePizzeria = (id, data) => adminApi.put(`/admin/pizzerias/${id}`, data);
export const deletePizzeria = (id) => adminApi.delete(`/admin/pizzerias/${id}`);
export const togglePizzeriaStatus = (id) => adminApi.patch(`/admin/pizzerias/${id}/toggle`);

// Clientes
export const getClientes = () => adminApi.get('/admin/clientes');
export const deleteCliente = (id) => adminApi.delete(`/admin/clientes/${id}`);

// Productos
export const getProductos = () => adminApi.get('/admin/productos');
export const updateProducto = (id, data) => adminApi.put(`/admin/productos/${id}`, data);
export const deleteProducto = (id) => adminApi.delete(`/admin/productos/${id}`);
export const toggleProductoStatus = (id) => adminApi.patch(`/admin/productos/${id}/toggle`);

// Pedidos
export const getPedidos = () => adminApi.get('/admin/pedidos');
export const updatePedidoEstado = (id, estado) => adminApi.patch(`/admin/pedidos/${id}/estado`, { estado });
export const deletePedido = (id) => adminApi.delete(`/admin/pedidos/${id}`);

// Estadísticas
export const getStats = () => adminApi.get('/admin/stats');

export default adminApi;
