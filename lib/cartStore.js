import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,

      setRestaurant: (id) => set({ restaurantId: id }),

      addItem: (item) => {
        set((state) => {
          // Key = itemId + sorted addon names
          const key = item.id + (item.addons || []).map((a) => a.name).sort().join(',');
          const existing = state.items.find((i) => i._key === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i._key === key ? { ...i, quantity: i.quantity + 1 } : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              {
                _key: key,
                id: item.id,
                name: item.name,
                price: item.price,
                image: item.images?.[0] || '',
                addons: item.addons || [],
                addonTotal: (item.addons || []).reduce((s, a) => s + a.price, 0),
                quantity: 1,
              },
            ],
          };
        });
      },

      removeItem: (key) =>
        set((state) => ({ items: state.items.filter((i) => i._key !== key) })),

      updateQty: (key, qty) => {
        if (qty <= 0) {
          get().removeItem(key);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i._key === key ? { ...i, quantity: qty } : i)),
        }));
      },

      clearCart: () => set({ items: [] }),
    }),
    { name: 'restaurant-cart' }
  )
);

// Selector helpers — compute these outside the store to avoid
// getter-stripping during JSON serialization by the persist middleware
export const selectItemCount = (state) =>
  state.items.reduce((s, i) => s + i.quantity, 0);

export const selectSubtotal = (state) =>
  state.items.reduce((s, i) => s + (i.price + i.addonTotal) * i.quantity, 0);
