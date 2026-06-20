import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

// State
const initialState = {
  amount: "",
  bankData: "",
  accountData: "",
  accountName: "",
  accountNumber: "",
  saveBankAccount: false,
  type: "", // ["NEW", "EXISTING"]
  isLoading: false,
  error: null,
};

// Actions
export const requestWithdraw = createAsyncThunk(
  "withdraw/requestWithdraw",
  async (arg, { getState, rejectWithValue }) => {
    try {
      const state = getState();
      const { shopId, bankAccountId, payload } = arg;

      const existingBankUrl = `/shops/${shopId}/withdraw/request/bank-account/${bankAccountId}`;
      const newBankUrl = `/shops/${shopId}/withdraw/request/bank-account/new`;

      const resRequestWithdraw = await axiosInstance.post(
        state.requestWithdraw.type === "EXISTING"
          ? existingBankUrl
          : newBankUrl,
        payload
      );

      return resRequestWithdraw;
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Slice
const requestWithdrawSlice = createSlice({
  name: "requestWithdraw",
  initialState,
  reducers: {
    setBankData: (state, action) => {
      state.amount = action.payload.amount ?? "";
      state.bankData = action.payload.bankName ?? "";
      state.accountData = action.payload.accountData ?? "";
      state.accountName = action.payload.accountName ?? "";
      state.accountNumber = action.payload.accountNumber ?? "";
      state.saveBankAccount = action.payload.isSave ?? false;
      state.type = action.payload.type ?? "";
    },
    resetBankData: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(requestWithdraw.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(requestWithdraw.fulfilled, (state) => {
        state.isLoading = false;
        state.error = null;
      })
      .addCase(requestWithdraw.rejected, (state, action) => {
        state.isLoading = false;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { setBankData, resetBankData } = requestWithdrawSlice.actions;

export default requestWithdrawSlice.reducer;
