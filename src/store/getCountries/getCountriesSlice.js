import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = "locations/countries";

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchCountries = createAsyncThunk(
  "locations/countries",
  async () => {
    const response = await axiosInstance.get(GET_URL);
    return response.data;
  }
);

const getCountriesSlice = createSlice({
  name: "countries",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
    },
    resetData: (state) => {
      state.data = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchCountries.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchCountries.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        state.data = action.payload.results;
        state.loading = false;
      })
      .addCase(fetchCountries.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

// export const { postAdded, reactionAdded } = postsSlice.actions;

export default getCountriesSlice.reducer;
