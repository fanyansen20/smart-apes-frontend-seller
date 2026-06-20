import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (country_id) =>
  `/locations/states?country_id=${country_id}&limit=99999`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchStatesSlice = createAsyncThunk(
  "locations/states",
  async ({ country_id }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(country_id));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getStatesSlice = createSlice({
  name: "states",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.data = [];
      state.status = "idle";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchStatesSlice.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchStatesSlice.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const results = action.payload.results;

        state.data = results;
        state.loading = false;
      })
      .addCase(fetchStatesSlice.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { resetStatus } = getStatesSlice.actions;

export default getStatesSlice.reducer;
