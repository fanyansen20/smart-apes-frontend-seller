import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (phoneNumber) => `shop-users/phone-number/${phoneNumber}`;

const initialState = {
  currentPhoneNumber: null,
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  responseCode: undefined,
  message: undefined,
  success: false,
  error: null,
};

export const fetchPhoneNumberCheckSlice = createAsyncThunk(
  "users/fetchPhoneNumberCheckSlice",
  async ({ phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.head(GET_URL(phoneNumber));
      return response;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const phoneNumberCheckSlice = createSlice({
  name: "phoneNumberCheck",
  initialState,
  reducers: {
    resetMessage: (state) => {
      state.message = null;
      state.responseCode = undefined;
    },
    resetStatus: (state) => {
      state.status = "idle";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchPhoneNumberCheckSlice.pending, (state) => {
        state.status = "loading";
        state.success = false;
        state.message = null;
        state.responseCode = undefined;
      })
      .addCase(fetchPhoneNumberCheckSlice.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentPhoneNumber = action.meta.arg?.phoneNumber;
        state.success = true;
        state.responseCode = action?.payload?.status;
      })
      .addCase(fetchPhoneNumberCheckSlice.rejected, (state, action) => {
        state.status = "failed";
        state.currentPhoneNumber = action.meta.arg?.phoneNumber;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
        state.success = false;
        state.message =
          action?.payload?.response?.status === 404 &&
          "Phone Number is already taken";
        state.responseCode = action?.payload?.response?.status;
      });
  },
});

export const { resetStatus, resetMessage } = phoneNumberCheckSlice.actions;

export default phoneNumberCheckSlice.reducer;
