import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

// State
const initialState = {
  count: null,
  loading: false,
  error: null,
};

export const SLA_BREACH_NOTIFICATION = 1; // SLA Breach notification appears in (days)

// Actions
export const getNewOrders = createAsyncThunk(
  "notifications/getNewOrders",
  async (arg, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(
        "/shop-orders?status=PENDING&page=1&limit=1000&sort_by=created_at:desc"
      );

      return res.data.totalResults;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Slice
const newOrderSlice = createSlice({
  name: "newOrderStore",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(getNewOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getNewOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.count = action.payload;
      })
      .addCase(getNewOrders.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export default newOrderSlice.reducer;
