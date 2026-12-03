import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = { items: [] };

const loadCart = () => {
  try {
    const stored = JSON.parse(localStorage.getItem('blueshell_cart'));
    if (stored && Array.isArray(stored.items)) {
      return stored;
    }
  } catch (e) {
    // ignore
  }
  return { items: [] };
};

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/cart');
    return res.data.cart;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const addToCart = createAsyncThunk('cart/addToCart', async ({ productId, quantity }, { rejectWithValue }) => {
  try {
    const res = await api.post('/cart', { productId, quantity });
    const cart = res.data.cart;
    const items = (cart.items || []).map((item) => ({
      _id: item._id,
      productId: item.product ? item.product._id : item.product,
      quantity: item.quantity,
    }));
    return items;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const updateCartItem = createAsyncThunk('cart/updateCartItem', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const res = await api.put(`/cart/${itemId}`, { quantity });
    const cart = res.data.cart;
    const items = (cart.items || []).map((item) => ({
      _id: item._id,
      productId: item.product ? item.product._id : item.product,
      quantity: item.quantity,
    }));
    return items;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const removeCartItem = createAsyncThunk('cart/removeCartItem', async (itemId, { rejectWithValue }) => {
  try {
    const res = await api.delete(`/cart/${itemId}`);
    const cart = res.data.cart;
    const items = (cart.items || []).map((item) => ({
      _id: item._id,
      productId: item.product ? item.product._id : item.product,
      quantity: item.quantity,
    }));
    return items;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCart: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload || [];
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.items = action.payload || [];
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.items = action.payload || [];
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = action.payload || [];
      })
      .addCase(addToCart.rejected, (state) => {
        state.items = state.items;
      });
  },
});

export const { clearCart } = cartSlice.actions;
export default cartSlice.reducer;
