import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const PARAMS = new URLSearchParams({
  type: "physical",
  limit: 200,
  pretty: true,
});
const GET_URL = `categories?${PARAMS}`;

const initialState = {
  data: [],
  maxChild: null,
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const fetchProductCategory = createAsyncThunk(
  "productCategory/fetchProductCategory",
  async () => {
    const response = await axiosInstance.get(GET_URL);
    return response.data;
  }
);

const productCategorySlice = createSlice({
  name: "productCategory",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProductCategory.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProductCategory.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        state.data = action.payload;
      })
      .addCase(fetchProductCategory.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

// export const { postAdded, reactionAdded } = postsSlice.actions;

export default productCategorySlice.reducer;
