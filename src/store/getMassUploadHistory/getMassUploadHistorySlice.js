import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = ({ page, limit }) =>
  `products/mass-upload/histories?${new URLSearchParams({
    page,
    limit,
    sort_by: "upload_date:desc",
  })}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  total_result: 0,
  loading: false,
  error: null,
};

export const fetchMassUploadHistory = createAsyncThunk(
  "products/mass-upload/histories",
  async (params, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(params));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getMassUploadHistory = createSlice({
  name: "massUploadHistory",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
    resetData: (state) => {
      state.data = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchMassUploadHistory.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchMassUploadHistory.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const { results, total_results } = action.payload;

        state.data = results;
        state.total_results = total_results;
        state.loading = false;
      })
      .addCase(fetchMassUploadHistory.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { resetData, resetStatus } = getMassUploadHistory.actions;

export default getMassUploadHistory.reducer;
