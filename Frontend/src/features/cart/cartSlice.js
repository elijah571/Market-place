import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'kasuwa.cart';

const loadState = () => {
  if (typeof window === 'undefined') return { items: [], promoCode: '' };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], promoCode: '' };
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      promoCode: parsed.promoCode || '',
    };
  } catch {
    return { items: [], promoCode: '' };
  }
};

const persist = (state) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items: state.items, promoCode: state.promoCode })
    );
  } catch {
    /* ignore quota errors */
  }
};

/** A stable key so the same product + variant stacks into one line. */
const lineKey = (item) =>
  [item.product, item.variantId || '', item.selectedColor || '', item.selectedSize || ''].join(
    '::'
  );

const initialState = { ...loadState(), hydratedFromServer: false };

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem(state, action) {
      const incoming = action.payload;
      const key = lineKey(incoming);
      const existing = state.items.find((item) => lineKey(item) === key);
      if (existing) {
        existing.quantity += incoming.quantity || 1;
      } else {
        state.items.push({ ...incoming, quantity: incoming.quantity || 1 });
      }
      persist(state);
    },
    updateQuantity(state, action) {
      const { key, quantity } = action.payload;
      const line = state.items.find((item) => lineKey(item) === key);
      if (line) line.quantity = Math.max(1, quantity);
      persist(state);
    },
    removeItem(state, action) {
      state.items = state.items.filter((item) => lineKey(item) !== action.payload);
      persist(state);
    },
    setPromoCode(state, action) {
      state.promoCode = action.payload || '';
      persist(state);
    },
    replaceCart(state, action) {
      state.items = (action.payload?.items || []).map((item) => ({
        product: item.product?._id || item.product,
        name: item.name,
        price: item.price,
        image: item.image,
        quantity: item.quantity,
        selectedColor: item.selectedColor || '',
        selectedSize: item.selectedSize || '',
        variantId: item.variantId || null,
        availableStock: item.availableStock,
      }));
      state.promoCode = action.payload?.promoCode || state.promoCode;
      state.hydratedFromServer = true;
      persist(state);
    },
    clearCart(state) {
      state.items = [];
      state.promoCode = '';
      persist(state);
    },
  },
});

export const {
  addItem,
  updateQuantity,
  removeItem,
  setPromoCode,
  replaceCart,
  clearCart,
} = cartSlice.actions;

export const cartLineKey = lineKey;

export const selectCartItems = (state) => state.cart.items;
export const selectPromoCode = (state) => state.cart.promoCode;
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);

export default cartSlice.reducer;
