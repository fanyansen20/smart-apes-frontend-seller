import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import moment from "moment";
import { axiosInstance } from "../../config/api";

// State
const initialState = {
  transactions: {},
  loading: false,
  error: null,
};

// Type
export const TRANSACTION_TYPE_OPTIONS = [
  { label: "Sales Income", param: "SALE" },
  { label: "Withdrawal", param: "WITHDRAW" },
  { label: "Pickup Delivery Fee", param: "PICKUP_FEE" },
  { label: "Refunded", param: "REFUND" },
];

const TRANSACTION_TYPE = TRANSACTION_TYPE_OPTIONS.reduce(
  (items, value) => ({ ...items, [value.param]: value }),
  {}
);

// Status
export const TRANSACTION_STATUS_OPTIONS = [
  { label: "Pending", param: "PENDING" },
  { label: "Completed", param: "COMPLETED" },
  { label: "Failed", param: "FAILED" },
  { label: "Refunded", param: "REFUNDED" },
];

const TRANSACTION_STATUS = TRANSACTION_STATUS_OPTIONS.reduce(
  (items, value) => ({ ...items, [value.param]: value }),
  {}
);

// Sorting
export const TRANSACTION_SORT_OPTIONS = [
  { label: "Amount: High to Low", query: "amount:desc" },
  { label: "Amount: Low to High", query: "amount:asc" },
  { label: "Time: Newest to Oldest", query: "trans_timestamp:desc" },
  { label: "Time: Oldest to Newest", query: "trans_timestamp:asc" },
];

// Actions
export const getBalanceTransactions = createAsyncThunk(
  "balance/getBalanceTransactions",
  async (arg, { rejectWithValue }) => {
    try {
      const { shopId, status, type, search, sort, page, limit } = arg || {};

      const params = [];

      status && params.push(`status=${status}`);
      type && params.push(`trans_type=${type}`);
      search && params.push(`query_string=${search}`);
      params.push(`sort_by=${sort ? sort : "trans_timestamp:desc"}`);
      params.push(`page=${page ? page : 1}`);
      params.push(`limit=${limit ? limit : 10}`);

      const allParams = params.join("&");

      const transactionData = await axiosInstance.get(
        `/shops/${shopId}/balance/transactions?${allParams}`
      );

      const transactionList = transactionData.data.results.map((item) => {
        return {
          ...item,
          trans_date: moment(item.trans_date).format("D MMM YYYY"),
          trans_type_label: TRANSACTION_TYPE?.[item.trans_type]?.label,
          status: TRANSACTION_STATUS?.[item.status]?.label,
        };
      });

      return { ...transactionData.data, results: transactionList };
    } catch (error) {
      return rejectWithValue(error);
    }
  }
);

// Slice
const balanceTransactionsSlice = createSlice({
  name: "balanceTransactionsStore",
  initialState,
  extraReducers: (builder) => {
    builder
      .addCase(getBalanceTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getBalanceTransactions.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.transactions = action.payload;
      })
      .addCase(getBalanceTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export default balanceTransactionsSlice.reducer;
