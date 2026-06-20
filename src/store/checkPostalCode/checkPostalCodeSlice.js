import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = ({ postal_code, country_id }) =>
  `shops/postal-code-validation?postal_code=${postal_code}&country_id=${country_id}`;

const initialState = {
  data: {},
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  message: undefined,
  success: false,
  error: null,
};

export const fetchPostalCodeCheck = createAsyncThunk(
  "users/fetchPostalCodeCheck",
  async (args, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(args));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const postalCodeCheckSlice = createSlice({
  name: "postalCodeCheck",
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
      .addCase(fetchPostalCodeCheck.pending, (state) => {
        state.status = "loading";
        state.success = false;
        state.error = null;
      })
      .addCase(fetchPostalCodeCheck.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentPostalCode = action.meta.arg?.postal_code;
        state.data = action.payload;
        state.message =
          !action.payload?.is_postal_code_valid && "Postal Code is Invalid";
        state.success = true;
        state.error = null;
      })
      .addCase(fetchPostalCodeCheck.rejected, (state, action) => {
        state.status = "failed";
        state.currentPostalCode = action.meta.arg?.postal_code;
        state.message = null;
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
        state.success = false;
      });
  },
});

export const { resetStatus, resetMessage } = postalCodeCheckSlice.actions;

export default postalCodeCheckSlice.reducer;
