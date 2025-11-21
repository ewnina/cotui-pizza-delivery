import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useDeliveryAuthStore = create(
  persist(
    (set) => ({
      token: null,
      delivery: null,
      isAuthenticated: false,
      
      login: (token, delivery) => {
        console.log('🔐 Guardando token de delivery:', token.substring(0, 20) + '...');
        console.log('🚚 Delivery:', delivery.nombre);
        
        localStorage.setItem('delivery_token', token);
        localStorage.setItem('delivery', JSON.stringify(delivery));
        
        set({ 
          token, 
          delivery, 
          isAuthenticated: true 
        });
      },
      
      logout: () => {
        console.log('👋 Cerrando sesión de delivery');
        localStorage.removeItem('delivery_token');
        localStorage.removeItem('delivery');
        set({ 
          token: null, 
          delivery: null, 
          isAuthenticated: false 
        });
      },
      
      updateDelivery: (delivery) => {
        localStorage.setItem('delivery', JSON.stringify(delivery));
        set({ delivery });
      },
    }),
    {
      name: 'delivery-auth-storage',
    }
  )
);
