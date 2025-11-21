import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      cliente: null,
      isAuthenticated: false,
      
      login: (token, cliente) => {
        localStorage.setItem('token', token);
        localStorage.setItem('cliente', JSON.stringify(cliente));
        set({ 
          token, 
          cliente, 
          isAuthenticated: true 
        });
      },
      
      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('cliente');
        set({ 
          token: null, 
          cliente: null, 
          isAuthenticated: false 
        });
      },
      
      updateCliente: (cliente) => set({ cliente }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

export const useCarritoStore = create((set, get) => ({
  items: [],
  pizzeria: null,
  
  addItem: (producto, cantidad = 1) => {
    const { items, pizzeria } = get();
    
    // Si es de otra pizzería, limpiar carrito
    if (pizzeria && pizzeria.id !== producto.pizzeria_id) {
      set({ 
        items: [{ ...producto, cantidad }], 
        pizzeria: { id: producto.pizzeria_id } 
      });
      return;
    }
    
    // Verificar si ya existe el producto
    const existingItem = items.find(item => item.id === producto.id);
    
    if (existingItem) {
      set({
        items: items.map(item =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        )
      });
    } else {
      set({ 
        items: [...items, { ...producto, cantidad }],
        pizzeria: { id: producto.pizzeria_id }
      });
    }
  },
  
  removeItem: (productoId) => {
    const { items } = get();
    const newItems = items.filter(item => item.id !== productoId);
    
    set({ 
      items: newItems,
      pizzeria: newItems.length === 0 ? null : get().pizzeria
    });
  },
  
  updateCantidad: (productoId, cantidad) => {
    if (cantidad <= 0) {
      get().removeItem(productoId);
      return;
    }
    
    set({
      items: get().items.map(item =>
        item.id === productoId
          ? { ...item, cantidad }
          : item
      )
    });
  },
  
  clearCarrito: () => set({ items: [], pizzeria: null }),
  
  getTotal: () => {
    const { items } = get();
    return items.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  },
  
  getSubtotal: () => get().getTotal(),
  
  getCostoDelivery: () => 75,
  
  getTotalConDelivery: () => get().getTotal() + get().getCostoDelivery(),
}));

export const usePedidoStore = create((set) => ({
  pedidoActual: null,
  historialPedidos: [],
  
  setPedidoActual: (pedido) => set({ pedidoActual: pedido }),
  
  addToHistorial: (pedido) => set((state) => ({
    historialPedidos: [pedido, ...state.historialPedidos]
  })),
  
  clearPedidoActual: () => set({ pedidoActual: null }),
}));
