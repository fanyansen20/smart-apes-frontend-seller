import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const POST_URL = (shop_id) => `shops/${shop_id}/withdraw/bank-accounts`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const addBankAccount = createAsyncThunk(
  "bankAccount/add",
  async (
    { shop_id, withdraw_bank_id, account_number, account_name },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.post(POST_URL(shop_id), {
        withdraw_bank_id,
        account_number,
        account_name,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const addBankAccountSlice = createSlice({
  name: "addProducts",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(addBankAccount.pending, (state) => {
        state.status = "loading";
      })
      .addCase(addBankAccount.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(addBankAccount.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = addBankAccountSlice.actions;

export default addBankAccountSlice.reducer;
