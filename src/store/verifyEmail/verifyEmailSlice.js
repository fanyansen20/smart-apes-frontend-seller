import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const getUrl = (token) =>
  `shop-user-auth/verify-email?${new URLSearchParams({ token })}`;

const initialState = {
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  responseCode: undefined,
  message: undefined,
  success: false,
  error: null,
};

export const fetchVerifyEmail = createAsyncThunk(
  "users/fetchVerifyEmail",
  async ({ token }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post(getUrl(token));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const verifyEmailSlice = createSlice({
  name: "verifyEmail",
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
      .addCase(fetchVerifyEmail.pending, (state) => {
        state.status = "loading";
        state.success = false;
        state.message = null;
      })
      .addCase(fetchVerifyEmail.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentEmail = action.meta.arg?.email;
        state.message = "Success Verify Email";
        state.success = true;
        state.responseCode = action?.payload?.status;
      })
      .addCase(fetchVerifyEmail.rejected, (state, action) => {
        state.status = "failed";
        state.currentEmail = action.meta.arg?.email;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
        state.success = false;
        state.message = null;
        state.responseCode = action?.payload?.response?.status;
      });
  },
});

export const { resetStatus, resetMessage } = verifyEmailSlice.actions;

export default verifyEmailSlice.reducer;
