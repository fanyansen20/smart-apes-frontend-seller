import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (slug) => `shops/slug/${slug}/total-ratings`;

const initialState = {
  data: {},
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const getStoreDecoration = createAsyncThunk(
  "store/getStoreDecoration",
  async ({ slug }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(slug));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getStoreDecorationSlice = createSlice({
  name: "getStoreDecoration",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(getStoreDecoration.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getStoreDecoration.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(getStoreDecoration.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = getStoreDecorationSlice.actions;

export default getStoreDecorationSlice.reducer;
