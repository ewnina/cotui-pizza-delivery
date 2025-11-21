import axios from 'axios';
import { API_URL } from '../config/api';

const pizzeriaApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para token de pizzería
pizzeriaApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('pizzeria_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth
export const loginPizzeria = (data) => pizzeriaApi.post('/pizzeria-auth/login', data);

// Perfil
export const getPizzeriaProfile = () => pizzeriaApi.get('/pizzeria-auth/profile');
export const updatePizzeriaProfile = (data) => pizzeriaApi.put('/pizzeria-auth/profile', data);

// Productos
export const getMisProductos = () => pizzeriaApi.get('/pizzeria-panel/productos');
export const createProducto = (data) => pizzeriaApi.post('/pizzeria-panel/productos', data);
export const updateProducto = (id, data) => pizzeriaApi.put(`/pizzeria-panel/productos/${id}`, data);
export const deleteProducto = (id) => pizzeriaApi.delete(`/pizzeria-panel/productos/${id}`);

// Pedidos de mi pizzería
export const getMisPedidos = (pizzeriaId) => pizzeriaApi.get(`${API_URL}/pedidos/pizzeria/${pizzeriaId}`);

export default pizzeriaApi;
