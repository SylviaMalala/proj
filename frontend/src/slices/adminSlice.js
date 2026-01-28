import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../api/axios';

// Async thunks
export const getAllUsers = createAsyncThunk(
  'admin/getAllUsers',
  async ({ page = 1, per_page = 20 } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/admin/users?page=${page}&per_page=${per_page}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch users');
    }
  }
);

export const getUser = createAsyncThunk(
  'admin/getUser',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/admin/users/${userId}`);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch user');
    }
  }
);

export const updateUser = createAsyncThunk(
  'admin/updateUser',
  async ({ userId, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/admin/users/${userId}`, data);
      return response.data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update user');
    }
  }
);

export const deleteUser = createAsyncThunk(
  'admin/deleteUser',
  async (userId, { rejectWithValue }) => {
    try {
      await axios.delete(`/admin/users/${userId}`);
      return userId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete user');
    }
  }
);

export const getAllTransactions = createAsyncThunk(
  'admin/getAllTransactions',
  async ({ page = 1, per_page = 50 } = {}, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/admin/transactions?page=${page}&per_page=${per_page}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch transactions');
    }
  }
);

export const getAnalytics = createAsyncThunk(
  'admin/getAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/admin/analytics');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch analytics');
    }
  }
);

export const getProfitTrends = createAsyncThunk(
  'admin/getProfitTrends',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/admin/profit-trends');
      return response.data.profit_trends;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch profit trends');
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    users: [],
    currentUser: null,
    transactions: [],
    analytics: null,
    profitTrends: [],
    total: 0,
    pages: 0,
    currentPage: 1,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentUser: (state) => {
      state.currentUser = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get All Users
      .addCase(getAllUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.currentPage = action.payload.current_page;
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get User
      .addCase(getUser.fulfilled, (state, action) => {
        state.currentUser = action.payload;
      })
      // Update User
      .addCase(updateUser.fulfilled, (state, action) => {
        const index = state.users.findIndex((u) => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
        if (state.currentUser?.id === action.payload.id) {
          state.currentUser = action.payload;
        }
      })
      // Delete User
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u.id !== action.payload);
      })
      // Get All Transactions
      .addCase(getAllTransactions.fulfilled, (state, action) => {
        state.transactions = action.payload.transactions;
      })
      // Get Analytics
      .addCase(getAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      })
      // Get Profit Trends
      .addCase(getProfitTrends.fulfilled, (state, action) => {
        state.profitTrends = action.payload;
      });
  },
});

export const { clearError, clearCurrentUser } = adminSlice.actions;
export default adminSlice.reducer;
