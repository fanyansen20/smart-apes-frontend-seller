import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const DELETE_URL = (shopId, bankAccountId) =>
  `shops/${shopId}/withdraw/bank-accounts/${bankAccountId}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const deleteBankAccount = createAsyncThunk(
  "delete/bankAccount",
  async ({ shopId, bankAccountId }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.delete(
        DELETE_URL(shopId, bankAccountId)
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const deleteBankAccountSlice = createSlice({
  name: "deleteBankAccount",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(deleteBankAccount.pending, (state) => {
        state.status = "loading";
      })
      .addCase(deleteBankAccount.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(deleteBankAccount.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = deleteBankAccountSlice.actions;

export default deleteBankAccountSlice.reducer;
