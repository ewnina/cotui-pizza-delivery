import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const usePizzeriaAuthStore = create(
  persist(
    (set) => ({
      token: null,
      pizzeria: null,
      isAuthenticated: false,
      
      login: (token, pizzeria) => {
        localStorage.setItem('pizzeria_token', token);
        localStorage.setItem('pizzeria', JSON.stringify(pizzeria));
        set({ 
          token, 
          pizzeria, 
          isAuthenticated: true 
        });
      },
      
      logout: () => {
        localStorage.removeItem('pizzeria_token');
        localStorage.removeItem('pizzeria');
        set({ 
          token: null, 
          pizzeria: null, 
          isAuthenticated: false 
        });
      },
      
      updatePizzeria: (pizzeria) => set({ pizzeria }),
    }),
    {
      name: 'pizzeria-auth-storage',
    }
  )
);
