import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = ({ shop_id, start_date, end_date }) =>
  `shops/${shop_id}/balance/income/monthly?${new URLSearchParams({
    start_date,
    end_date,
  })}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchIncomeAnalytics = createAsyncThunk(
  "shops/balance",
  async ({ shop_id, start_date, end_date }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(
        GET_URL({ shop_id, start_date, end_date })
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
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
      .addCase(fetchIncomeAnalytics.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchIncomeAnalytics.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        state.data = action.payload;
        state.loading = false;
      })
      .addCase(fetchIncomeAnalytics.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

// export const { postAdded, reactionAdded } = postsSlice.actions;

export default getCountriesSlice.reducer;
