import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (specificationId) => `specifications/${specificationId}/values`;

const initialState = {
  data: {},
  total: 0,
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const fetchSpesificationValues = createAsyncThunk(
  "specificationValues/fetchSpesificationValues",
  async ({ id }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(id));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const specificationValuesSlice = createSlice({
  name: "specificationValues",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.data = {};
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchSpesificationValues.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchSpesificationValues.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const { title } = action.meta.arg;
        const results = action.payload.results;

        state.data = {
          ...state.data,
          [title]: results,
        };

        state.total = Object.keys(state.data).length;
      })
      .addCase(fetchSpesificationValues.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { resetStatus } = specificationValuesSlice.actions;

export default specificationValuesSlice.reducer;
