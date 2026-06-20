import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (shop_id) => `shops/${shop_id}/withdraw/bank-accounts`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchBankAccountList = createAsyncThunk(
  "shop/bankAccounts",
  async ({ shop_id }) => {
    const response = await axiosInstance.get(GET_URL(shop_id));
    return response.data;
  }
);

const getBankAccountListSlice = createSlice({
  name: "bankAccounts",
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
      .addCase(fetchBankAccountList.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchBankAccountList.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        state.data = action.payload.results;
        state.loading = false;
      })
      .addCase(fetchBankAccountList.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

// export const { postAdded, reactionAdded } = postsSlice.actions;

export default getBankAccountListSlice.reducer;
