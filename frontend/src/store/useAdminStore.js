import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAdminAuthStore = create(
  persist(
    (set) => ({
      token: null,
      admin: null,
      isAuthenticated: false,
      
      login: (token, admin) => {
        console.log('🔐 Guardando token de admin:', token.substring(0, 20) + '...');
        console.log('👤 Admin:', admin.nombre);
        
        localStorage.setItem('admin_token', token);
        localStorage.setItem('admin', JSON.stringify(admin));
        
        set({ 
          token, 
          admin, 
          isAuthenticated: true 
        });
      },
      
      logout: () => {
        console.log('👋 Cerrando sesión de admin');
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin');
        set({ 
          token: null, 
          admin: null, 
          isAuthenticated: false 
        });
      },
      
      updateAdmin: (admin) => {
        localStorage.setItem('admin', JSON.stringify(admin));
        set({ admin });
      },
    }),
    {
      name: 'admin-auth-storage',
    }
  )
);
