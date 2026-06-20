import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (email) => `shop-users/email/${email}`;

const initialState = {
  currentEmail: null,
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  message: undefined,
  success: false,
  error: null,
};

export const fetchEmailCheck = createAsyncThunk(
  "users/fetchEmailCheck",
  async ({ email }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(email));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const emailCheckSlice = createSlice({
  name: "emailCheck",
  initialState,
  reducers: {
    resetMessage: (state) => {
      state.message = null;
    },
    resetStatus: (state) => {
      state.status = "idle";
    },
    resetCurrentEmailState: (state) => {
      state.currentEmail = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchEmailCheck.pending, (state, action) => {
        state.status = "loading";
        state.currentEmail = action.meta.arg?.email;
        state.success = false;
        state.message = null;
      })
      .addCase(fetchEmailCheck.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
        state.success = true;
      })
      .addCase(fetchEmailCheck.rejected, (state, action) => {
        state.status = "failed";
        state.message =
          action?.payload?.response?.status === 404 && "Email is already taken";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
        state.success = false;
      });
  },
});

export const { resetStatus, resetMessage, resetCurrentEmailState } =
  emailCheckSlice.actions;

export default emailCheckSlice.reducer;
