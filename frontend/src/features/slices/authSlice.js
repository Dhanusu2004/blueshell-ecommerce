import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

const initialState = {
  user: JSON.parse(localStorage.getItem('blueshell_user')) || null,
  token: localStorage.getItem('blueshell_token') || null,
  loading: false,
  error: null,
};

export const registerUser = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', userData);
    localStorage.setItem('blueshell_token', res.data.token);
    localStorage.setItem('blueshell_user', JSON.stringify(res.data.user));
    return res.data.user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', credentials);
    localStorage.setItem('blueshell_token', res.data.token);
    localStorage.setItem('blueshell_user', JSON.stringify(res.data.user));
    return res.data.user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/auth/me');
    return res.data.user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  localStorage.removeItem('blueshell_token');
  localStorage.removeItem('blueshell_user');
  return null;
});

export const updateUser = createAsyncThunk('auth/update', async (userData, { rejectWithValue }) => {
  try {
    const res = await api.put('/users/profile', userData);
    localStorage.setItem('blueshell_user', JSON.stringify(res.data.user));
    return res.data.user;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const changePassword = createAsyncThunk('auth/changePassword', async (data, { rejectWithValue }) => {
  try {
    const res = await api.put('/auth/change-password', data);
    return res.data;
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.token = localStorage.getItem('blueshell_token');
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.token = localStorage.getItem('blueshell_token');
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload;
        state.token = localStorage.getItem('blueshell_token');
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.token = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.error = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
