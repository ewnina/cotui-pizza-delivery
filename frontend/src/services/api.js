import axios from 'axios';
import { API_URL } from '../config/api';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a las peticiones
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de respuesta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token inválido o expirado
      localStorage.removeItem('token');
      localStorage.removeItem('cliente');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Funciones de API

// Pizzerías
export const getPizzerias = () => api.get('/pizzerias');
export const getPizzeriaById = (id) => api.get(`/pizzerias/${id}`);
export const getPizzeriaProductos = (id) => api.get(`/pizzerias/${id}/productos`);

// Productos
export const getProductos = () => api.get('/productos');
export const getProductoById = (id) => api.get(`/productos/${id}`);

// Clientes
export const registerCliente = (data) => api.post('/clientes/register', data);
export const loginCliente = (data) => api.post('/clientes/login', data);
export const getClienteById = (id) => api.get(`/clientes/${id}`);

// Pedidos
export const createPedido = (data) => api.post('/pedidos', data);
export const getPedidoById = (id) => api.get(`/pedidos/${id}`);
export const getPedidosByCliente = (id) => api.get(`/pedidos/cliente/${id}`);
export const updatePedidoEstado = (id, estado) => api.patch(`/pedidos/${id}/estado`, { estado });
export const getPedidosPendientes = () => api.get('/pedidos/delivery/pendientes');

// Direcciones
export const addDireccion = (data) => api.post('/pedidos/direcciones', data);
export const getDireccionesByCliente = (id) => api.get(`/pedidos/direcciones/cliente/${id}`);

export default api;
