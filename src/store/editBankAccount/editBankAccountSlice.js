import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const PATCH_URL = (shopId, bankAccountId) =>
  `shops/${shopId}/withdraw/bank-accounts/${bankAccountId}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const editBankAccount = createAsyncThunk(
  "patch/products/bankAccountId",
  async (
    {
      shop_id,
      bank_account_id,
      withdraw_bank_id,
      account_number,
      account_name,
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosInstance.patch(
        PATCH_URL(shop_id, bank_account_id),
        { withdraw_bank_id, account_number, account_name }
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const editBankAccountSlice = createSlice({
  name: "editBankAccount",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(editBankAccount.pending, (state) => {
        state.status = "loading";
      })
      .addCase(editBankAccount.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(editBankAccount.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = editBankAccountSlice.actions;

export default editBankAccountSlice.reducer;
