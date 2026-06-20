import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

// Register state
const initialState = {
  data: [],
  error: null,
  success: false,
  loading: false,
};

// Register Function
export const doRegister = createAsyncThunk(
  "auth/doRegister",
  async (arg, { rejectWithValue }) => {
    const { data, captchaToken } = arg;
    try {
      const headers = {
        "Content-Type": "application/json",
        "Captcha-Token": captchaToken,
      };

      const response = await axiosInstance.post(
        "/shop-user-auth/register",
        data,
        {
          headers,
        }
      );
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const registerSlice = createSlice({
  name: "registerStore",
  initialState,
  reducers: {
    setRegisterData: (state, { payload }) => {
      Object.keys(payload).forEach((key) => {
        state[key] = payload[key];
      });
    },
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
      state.success = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(doRegister.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(doRegister.fulfilled, (state) => {
        state.loading = false;
        state.success = true;
        state.error = null;
      })
      .addCase(doRegister.rejected, (state, action) => {
        state.loading = false;
        state.success = false;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { setRegisterData, resetStatus } = registerSlice.actions;

export default registerSlice.reducer;
