import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const POST_URL = (product_id) => `products/${product_id}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const patchProductById = createAsyncThunk(
  "patch/products/product_id",
  async ({ value, product_id }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(POST_URL(product_id), value, {
        "Content-Type": "multipart/form-data",
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const patchProductByIdSlice = createSlice({
  name: "patchProductById",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(patchProductById.pending, (state) => {
        state.status = "loading";
      })
      .addCase(patchProductById.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(patchProductById.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = patchProductByIdSlice.actions;

export default patchProductByIdSlice.reducer;
