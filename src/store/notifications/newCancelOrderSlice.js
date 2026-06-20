import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";
import sub from "date-fns/sub";
import { format, startOfDay, endOfDay } from "date-fns";

// State
const initialState = {
  count: 0,
  loading: false,
  error: null,
};

// Constant
const DATE_LIMIT = 1; //cancelled order date limit (in day(s))

// Actions
export const getNewCancelOrders = createAsyncThunk(
  "notifications/getNewCancelOrder",
  async (arg, { rejectWithValue }) => {
    try {
      const startDate = format(
        sub(startOfDay(new Date()), { days: DATE_LIMIT }),
        "yyyy-MM-dd'T'HH:mm:ss'Z'"
      );
      const endDate = format(endOfDay(new Date()), "yyyy-MM-dd'T'HH:mm:ss'Z'");

      const res = await axiosInstance.get(
        `/shop-orders?status=ORDER_CANCEL&order_date[gte]=${startDate}&order_date[lte]=${endDate}&page=1&limit=1000&sort_by=created_at:desc`
      );

      return res.data.totalResults;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Slice
const newCancelOrderSlice = createSlice({
  name: "newCancelOrderStore",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(getNewCancelOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getNewCancelOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.count = action.payload;
      })
      .addCase(getNewCancelOrders.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export default newCancelOrderSlice.reducer;
