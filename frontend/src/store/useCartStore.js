import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      // Agregar item al carrito
      addItem: (product) => {
        const items = get().items;
        const existingItem = items.find(
          item => item.id === product.id && item.pizzeria_id === product.pizzeria_id
        );

        if (existingItem) {
          set({
            items: items.map(item =>
              item.id === product.id && item.pizzeria_id === product.pizzeria_id
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
            )
          });
        } else {
          set({
            items: [...items, { ...product, cantidad: 1 }]
          });
        }
      },

      // Remover item del carrito
      removeItem: (productId, pizzeriaId) => {
        set({
          items: get().items.filter(
            item => !(item.id === productId && item.pizzeria_id === pizzeriaId)
          )
        });
      },

      // Actualizar cantidad
      updateQuantity: (productId, pizzeriaId, cantidad) => {
        if (cantidad <= 0) {
          get().removeItem(productId, pizzeriaId);
          return;
        }

        set({
          items: get().items.map(item =>
            item.id === productId && item.pizzeria_id === pizzeriaId
              ? { ...item, cantidad }
              : item
          )
        });
      },

      // Incrementar cantidad
      incrementQuantity: (productId, pizzeriaId) => {
        set({
          items: get().items.map(item =>
            item.id === productId && item.pizzeria_id === pizzeriaId
              ? { ...item, cantidad: item.cantidad + 1 }
              : item
          )
        });
      },

      // Decrementar cantidad
      decrementQuantity: (productId, pizzeriaId) => {
        const item = get().items.find(
          i => i.id === productId && i.pizzeria_id === pizzeriaId
        );
        
        if (item && item.cantidad <= 1) {
          get().removeItem(productId, pizzeriaId);
        } else {
          set({
            items: get().items.map(item =>
              item.id === productId && item.pizzeria_id === pizzeriaId
                ? { ...item, cantidad: item.cantidad - 1 }
                : item
            )
          });
        }
      },

      // Limpiar carrito
      clearCart: () => set({ items: [] }),

      // Limpiar items de una pizzería específica
      clearPizzeriaItems: (pizzeriaId) => {
        set({
          items: get().items.filter(item => item.pizzeria_id !== pizzeriaId)
        });
      },

      // Getters computados
      get total() {
        return get().items.reduce(
          (sum, item) => sum + item.precio * item.cantidad,
          0
        );
      },

      get itemCount() {
        return get().items.reduce((sum, item) => sum + item.cantidad, 0);
      },

      get pizzeriasEnCarrito() {
        const pizzeriaIds = [...new Set(get().items.map(item => item.pizzeria_id))];
        return pizzeriaIds;
      }
    }),
    {
      name: 'cotui-cart-storage',
    }
  )
);

export default useCartStore;
