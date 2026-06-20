import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (categoryId) => `/categories/${categoryId}/specifications`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchSpecificationsByCategoryId = createAsyncThunk(
  "specifications/category_id",
  async ({ categoryId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(categoryId));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getSpecificationsByCategoryIdSlice = createSlice({
  name: "specificationsByCategoryId",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.data = [];
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchSpecificationsByCategoryId.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchSpecificationsByCategoryId.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        state.data = action.payload;
        state.loading = false;
      })
      .addCase(fetchSpecificationsByCategoryId.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
        state.loading = false;
      });
  },
});

export const { resetStatus } = getSpecificationsByCategoryIdSlice.actions;

export default getSpecificationsByCategoryIdSlice.reducer;
