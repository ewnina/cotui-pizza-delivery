
export const API_URL = 'https://cotuifastfood.duckdns.org/api';
export const SOCKET_URL = 'https://cotuifastfood.duckdns.org';

export const ENDPOINTS = {
  // Pizzerías
  pizzerias: '/pizzerias',
  pizzeriaById: (id) => `/pizzerias/${id}`,
  pizzeriaProductos: (id) => `/pizzerias/${id}/productos`,
  
  // Productos
  productos: '/productos',
  productoById: (id) => `/productos/${id}`,
  
  // Clientes
  clienteRegister: '/clientes/register',
  clienteLogin: '/clientes/login',
  clienteById: (id) => `/clientes/${id}`,
  
  // Pedidos
  pedidos: '/pedidos',
  pedidoById: (id) => `/pedidos/${id}`,
  pedidosByCliente: (id) => `/pedidos/cliente/${id}`,
  pedidoEstado: (id) => `/pedidos/${id}/estado`,
  pedidosPendientes: '/pedidos/delivery/pendientes',
  
  // Direcciones
  direcciones: '/pedidos/direcciones',
  direccionesByCliente: (id) => `/pedidos/direcciones/cliente/${id}`,
};
