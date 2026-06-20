import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (shopId) => `shops/${shopId}/withdraw/banks`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchBankList = createAsyncThunk(
  "shop/banks",
  async ({ shopId }) => {
    const response = await axiosInstance.get(GET_URL(shopId));
    return response.data;
  }
);

const getBankListSlice = createSlice({
  name: "banks",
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
      .addCase(fetchBankList.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchBankList.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        state.data = action.payload.results;
        state.loading = false;
      })
      .addCase(fetchBankList.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

// export const { postAdded, reactionAdded } = postsSlice.actions;

export default getBankListSlice.reducer;
