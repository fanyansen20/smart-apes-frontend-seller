import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (productId) => `/products/${productId}`;

const initialState = {
  data: {},
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchProductById = createAsyncThunk(
  "products/id",
  async ({ productId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(productId));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getProductByIdSlice = createSlice({
  name: "productById",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.data = {};
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProductById.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const results = action.payload;

        state.data = results;
        state.loading = false;
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action?.payload?.message;
        state.loading = false;
      });
  },
});

export const { resetStatus } = getProductByIdSlice.actions;

export default getProductByIdSlice.reducer;
