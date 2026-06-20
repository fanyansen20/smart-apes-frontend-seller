import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (title, shop_id) =>
  `products/?title=${title}&shop_id=${shop_id}`;

const initialState = {
  data: [],
  notExits: true,
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const fetchProductByName = createAsyncThunk(
  "products/fetchProductByName",
  async ({ title, shop_id }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(title, shop_id));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const productByNameSlice = createSlice({
  name: "productByName",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.data = [];
      state.notExits = true;
      state.status = "idle";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProductByName.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProductByName.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const results = action.payload.results;

        state.data = results;
        state.total = results.length;
        state.notExits = results.length === 0;
      })
      .addCase(fetchProductByName.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { resetStatus } = productByNameSlice.actions;

export default productByNameSlice.reducer;
