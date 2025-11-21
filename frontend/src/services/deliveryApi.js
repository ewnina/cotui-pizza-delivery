import axios from 'axios';
import { API_URL } from '../config/api';

const deliveryApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
deliveryApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('delivery_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores
deliveryApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('delivery_token');
      localStorage.removeItem('delivery');
      window.location.href = '/delivery';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginDelivery = (data) => deliveryApi.post('/delivery-auth/login', data);
export const getDeliveryProfile = () => deliveryApi.get('/delivery-auth/profile');
export const updateDeliveryProfile = (data) => deliveryApi.put('/delivery-auth/profile', data);

// Pedidos
export const getPedidosPendientes = () => deliveryApi.get('/pedidos/delivery/pendientes');
export const tomarPedido = (pedidoId) => deliveryApi.patch(`/pedidos/${pedidoId}/tomar`);
export const entregarPedido = (pedidoId) => deliveryApi.patch(`/pedidos/${pedidoId}/entregar`);

export default deliveryApi;
