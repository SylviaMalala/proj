import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from '../api/axios';

// Async thunks
export const getBeneficiaries = createAsyncThunk(
  'beneficiaries/getBeneficiaries',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('/beneficiaries/');
      return response.data.beneficiaries;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch beneficiaries');
    }
  }
);

export const addBeneficiary = createAsyncThunk(
  'beneficiaries/addBeneficiary',
  async (beneficiaryData, { rejectWithValue }) => {
    try {
      const response = await axios.post('/beneficiaries/', beneficiaryData);
      return response.data.beneficiary;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to add beneficiary');
    }
  }
);

export const updateBeneficiary = createAsyncThunk(
  'beneficiaries/updateBeneficiary',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(`/beneficiaries/${id}`, data);
      return response.data.beneficiary;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update beneficiary');
    }
  }
);

export const deleteBeneficiary = createAsyncThunk(
  'beneficiaries/deleteBeneficiary',
  async (beneficiaryId, { rejectWithValue }) => {
    try {
      await axios.delete(`/beneficiaries/${beneficiaryId}`);
      return beneficiaryId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete beneficiary');
    }
  }
);

export const searchUsers = createAsyncThunk(
  'beneficiaries/searchUsers',
  async (query, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/beneficiaries/search?q=${query}`);
      return response.data.users;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Search failed');
    }
  }
);

const beneficiarySlice = createSlice({
  name: 'beneficiaries',
  initialState: {
    beneficiaries: [],
    searchResults: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Beneficiaries
      .addCase(getBeneficiaries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBeneficiaries.fulfilled, (state, action) => {
        state.loading = false;
        state.beneficiaries = action.payload;
      })
      .addCase(getBeneficiaries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Add Beneficiary
      .addCase(addBeneficiary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addBeneficiary.fulfilled, (state, action) => {
        state.loading = false;
        state.beneficiaries.push(action.payload);
      })
      .addCase(addBeneficiary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Beneficiary
      .addCase(updateBeneficiary.fulfilled, (state, action) => {
        const index = state.beneficiaries.findIndex((b) => b.id === action.payload.id);
        if (index !== -1) {
          state.beneficiaries[index] = action.payload;
        }
      })
      // Delete Beneficiary
      .addCase(deleteBeneficiary.fulfilled, (state, action) => {
        state.beneficiaries = state.beneficiaries.filter((b) => b.id !== action.payload);
      })
      // Search Users
      .addCase(searchUsers.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearSearchResults } = beneficiarySlice.actions;
export default beneficiarySlice.reducer;
