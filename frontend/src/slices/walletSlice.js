import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../api/axios';

// Async thunks
export const getWallet = createAsyncThunk(
  'wallet/getWallet',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/wallets/');
      return response.data.wallet;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch wallet');
    }
  }
);

export const depositFunds = createAsyncThunk(
  'wallet/depositFunds',
  async (depositData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/wallets/deposit', depositData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Deposit failed');
    }
  }
);

export const getBalance = createAsyncThunk(
  'wallet/getBalance',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/wallets/balance');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch balance');
    }
  }
);

export const getAnalytics = createAsyncThunk(
  'wallet/getAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/users/analytics');
      return response.data.analytics;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch analytics');
    }
  }
);

const walletSlice = createSlice({
  name: 'wallet',
  initialState: {
    wallet: null,
    analytics: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Wallet
      .addCase(getWallet.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getWallet.fulfilled, (state, action) => {
        state.loading = false;
        state.wallet = action.payload;
      })
      .addCase(getWallet.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Deposit Funds
      .addCase(depositFunds.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(depositFunds.fulfilled, (state, action) => {
        state.loading = false;
        state.wallet = action.payload.wallet;
      })
      .addCase(depositFunds.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Balance
      .addCase(getBalance.fulfilled, (state, action) => {
        if (state.wallet) {
          state.wallet.balance = action.payload.balance;
        }
      })
      // Get Analytics
      .addCase(getAnalytics.pending, (state) => {
        state.loading = true;
      })
      .addCase(getAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload;
      })
      .addCase(getAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = walletSlice.actions;
export default walletSlice.reducer;
