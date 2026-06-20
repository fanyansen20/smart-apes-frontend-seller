import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";
import { dateFormatter } from "../../helper/dateFormatter";
import { GROUPED_DISPUTED_CATEGORIES } from "../../pages/Auth/Orders/constant/disputeOrdersConstant";

const initialState = {
  data: [],
  page: 0,
  rowsPerPage: 10,
  totalPages: 0,
  totalResults: 0,
  isLoading: false,
  error: null,
};

export const getDisputeOrders = createAsyncThunk(
  "getDisputeOrders",
  async (arg, thunkAPI) => {
    try {
      const { auth } = thunkAPI.getState() || {};
      const { status, limit, page } = arg || {};

      const params = new URLSearchParams();
      if (status) {
        const statusGroup = GROUPED_DISPUTED_CATEGORIES?.[status];
        params.append("status", statusGroup.join(","));
      }
      params.append("shopId", auth?.shopData?.id);
      params.append("limit", limit);
      params.append("page", page + 1);

      const response = await axiosInstance.get(
        "/disputed-orders?" + params.toString()
      );

      return response?.data?.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error?.response?.data?.data?.message || error
      );
    }
  }
);

export const acceptRefund = createAsyncThunk(
  "acceptRefund",
  async (arg, thunkAPI) => {
    try {
      const { disputedOrderId } = arg || {};

      const refundRes = await axiosInstance.post(
        `/disputed-orders/${disputedOrderId}/refund`
      );

      return refundRes;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error?.response?.data?.data?.message || error
      );
    }
  }
);

export const rejectRefund = createAsyncThunk(
  "rejectRefund",
  async (arg, thunkAPI) => {
    try {
      const { disputedOrderId, payload } = arg || {};

      const rejectData = new FormData();
      rejectData.set("reason", payload?.reason?.label);
      rejectData.set("description", payload?.description);
      if (payload?.videoProof)
        rejectData.append(
          "proofs",
          payload?.videoProof?.[0],
          payload?.videoProof?.[0]?.name
        );
      if (payload?.photoProof)
        rejectData.append(
          "proofs",
          payload?.photoProof?.[0],
          payload?.photoProof?.[0]?.name
        );

      // Set formdata axios config
      const config = {
        headers: {
          "Content-type": "multipart/form-data",
        },
      };

      const refundRes = await axiosInstance.post(
        `/disputed-orders/${disputedOrderId}/reject-refund`,
        rejectData,
        config
      );

      return refundRes;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error?.response?.data?.data?.message || error
      );
    }
  }
);

const disputeOrderSlice = createSlice({
  name: "disputeOrderStore",
  initialState,
  reducers: {
    handleChangePage: (state, action) => {
      state.page = Number(action.payload) || 0;
    },
    handleChangeRowsPerPage: (state, action) => {
      state.rowsPerPage = Number(action.payload) || 10;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getDisputeOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getDisputeOrders.fulfilled, (state, action) => {
        const { results, limit, totalPages, totalResults } =
          action?.payload || {};

        const disputeOrdersData = results?.map((order) => ({
          ...order,
          createdAt: dateFormatter({
            value: order?.createdAt,
            formatting: "D MMMM YYYY HH:mm",
          }),
          refundDate: dateFormatter({
            value: order?.createdAt,
          }),
          histories: order?.histories?.map((history) => ({
            ...history,
            createdAt: dateFormatter({
              value: history?.createdAt,
            }),
          })),
        }));

        state.data = disputeOrdersData;
        state.rowsPerPage = Number(limit || 10);
        state.totalPages = Number(totalPages || 0);
        state.totalResults = Number(totalResults || 0);
        state.isLoading = false;
      })
      .addCase(getDisputeOrders.rejected, (state, action) => {
        state.data = [];
        state.isLoading = false;
        state.error = action.error.message;
      });
  },
});

export const { handleChangePage, handleChangeRowsPerPage } =
  disputeOrderSlice.actions;

export default disputeOrderSlice.reducer;
