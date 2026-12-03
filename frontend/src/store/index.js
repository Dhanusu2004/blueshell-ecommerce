import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/slices/authSlice';
import cartReducer from '../features/slices/cartSlice';
import wishlistReducer from '../features/slices/wishlistSlice';
import productsReducer from '../features/slices/productsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    products: productsReducer,
  },
});

store.subscribe(() => {
  const state = store.getState();
  try {
    localStorage.setItem('blueshell_cart', JSON.stringify(state.cart.items));
  } catch (e) {
    // ignore storage errors
  }
});

export default store;
