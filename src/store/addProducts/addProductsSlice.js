import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const POST_URL = "products";

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const addNewProduct = createAsyncThunk(
  "products/addNewProduct",
  async (initialPost, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(POST_URL, initialPost, {
        "Content-Type": "multipart/form-data",
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const addProductsSlice = createSlice({
  name: "addProducts",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(addNewProduct.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addNewProduct.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(addNewProduct.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = addProductsSlice.actions;

export default addProductsSlice.reducer;
