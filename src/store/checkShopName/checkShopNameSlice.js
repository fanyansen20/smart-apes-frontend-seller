import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (shopName) => `shops/name/${shopName}`;

const initialState = {
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  responseCode: undefined,
  message: undefined,
  success: false,
  error: null,
};

export const fetchShopNameCheck = createAsyncThunk(
  "users/fetchShopNameCheck",
  async ({ shopName }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.head(GET_URL(shopName));
      return response;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const shopNameCheckSlice = createSlice({
  name: "shopNameCheck",
  initialState,
  reducers: {
    resetMessage: (state) => {
      state.message = null;
    },
    resetStatus: (state) => {
      state.status = "idle";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchShopNameCheck.pending, (state) => {
        state.status = "loading";
        state.success = false;
        state.message = null;
      })
      .addCase(fetchShopNameCheck.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentShopName = action.meta.arg?.shopName;
        state.message = "Store Name is already taken";
        state.success = true;
        state.responseCode = action?.payload?.status;
      })
      .addCase(fetchShopNameCheck.rejected, (state, action) => {
        state.status = "failed";
        state.currentShopName = action.meta.arg?.shopName;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
        state.success = false;
        state.message = null;
        state.responseCode = action?.payload?.response?.status;
      });
  },
});

export const { resetStatus, resetMessage } = shopNameCheckSlice.actions;

export default shopNameCheckSlice.reducer;
