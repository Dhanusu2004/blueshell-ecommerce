import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = { items: [] };

export const fetchWishlist = createAsyncThunk('wishlist/fetchWishlist', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/wishlist');
    return res.data.products;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (productId, { getState, rejectWithValue }) => {
  try {
    const state = getState();
    const exists = state.wishlist.items.some((id) => id === productId);
    if (exists) {
      await api.delete(`/wishlist/${productId}`);
    } else {
      await api.post('/wishlist', { productId });
    }
    return productId;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlistLocal: (state, action) => {
      const productId = action.payload;
      const exists = state.items.includes(productId);
      if (exists) {
        state.items = state.items.filter((id) => id !== productId);
      } else {
        state.items.push(productId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = (action.payload || []).map((p) => (p && p._id ? p._id : p));
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        const productId = action.payload;
        if (!state.items.includes(productId)) {
          state.items.push(productId);
        } else {
          state.items = state.items.filter((id) => id !== productId);
        }
      })
      .addCase(toggleWishlist.rejected, (state) => {
        state.items = state.items;
      });
  },
});

export const { toggleWishlistLocal } = wishlistSlice.actions;
export default wishlistSlice.reducer;
