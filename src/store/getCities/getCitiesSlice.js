import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (state_id) =>
  `/locations/cities?limit=99999&state_id=${state_id}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchCitiesSlice = createAsyncThunk(
  "locations/cities",
  async ({ state_id }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(state_id));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getCitiesSlice = createSlice({
  name: "cities",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.data = [];
      state.status = "idle";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCitiesSlice.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchCitiesSlice.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const results = action.payload.results;

        state.data = results;
        state.loading = false;
      })
      .addCase(fetchCitiesSlice.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
        state.loading = false;
      });
  },
});

export const { resetStatus } = getCitiesSlice.actions;

export default getCitiesSlice.reducer;
