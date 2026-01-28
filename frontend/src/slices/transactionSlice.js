import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../api/axios';

// Async thunks
export const getTransactions = createAsyncThunk(
  'transactions/getTransactions',
  async ({ page = 1, per_page = 20, type } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ page, per_page });
      if (type) params.append('type', type);
      const response = await axios.get(`/transactions/?${params}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch transactions');
    }
  }
);

export const sendMoney = createAsyncThunk(
  'transactions/sendMoney',
  async (transferData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/transactions/send', transferData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Transfer failed');
    }
  }
);

export const getTransaction = createAsyncThunk(
  'transactions/getTransaction',
  async (transactionId, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/transactions/${transactionId}`);
      return response.data.transaction;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch transaction');
    }
  }
);

export const getTransactionSummary = createAsyncThunk(
  'transactions/getTransactionSummary',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/transactions/summary');
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch summary');
    }
  }
);

const transactionSlice = createSlice({
  name: 'transactions',
  initialState: {
    transactions: [],
    currentTransaction: null,
    summary: null,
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
    clearCurrentTransaction: (state) => {
      state.currentTransaction = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Transactions
      .addCase(getTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions = action.payload.transactions;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.currentPage = action.payload.current_page;
      })
      .addCase(getTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Send Money
      .addCase(sendMoney.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMoney.fulfilled, (state, action) => {
        state.loading = false;
        state.transactions.unshift(action.payload.transaction);
      })
      .addCase(sendMoney.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Transaction
      .addCase(getTransaction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTransaction.fulfilled, (state, action) => {
        state.loading = false;
        state.currentTransaction = action.payload;
      })
      .addCase(getTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Summary
      .addCase(getTransactionSummary.fulfilled, (state, action) => {
        state.summary = action.payload;
      });
  },
});

export const { clearError, clearCurrentTransaction } = transactionSlice.actions;
export default transactionSlice.reducer;
