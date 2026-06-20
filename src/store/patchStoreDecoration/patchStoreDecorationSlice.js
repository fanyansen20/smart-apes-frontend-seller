import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const POST_URL = (shop_id) => `shops/${shop_id}`;

const initialState = {
  data: [],
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const patchStoreDecoration = createAsyncThunk(
  "store/patchStoreDecoration",
  async ({ value, shop_id }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.patch(POST_URL(shop_id), value, {
        "Content-Type": "multipart/form-data",
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const patchStoreDecorationSlice = createSlice({
  name: "patchStoreDecoration",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(patchStoreDecoration.pending, (state) => {
        state.status = "loading";
      })
      .addCase(patchStoreDecoration.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(patchStoreDecoration.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action?.payload?.response?.data?.message || action?.payload?.message;
      });
  },
});

export const { resetStatus } = patchStoreDecorationSlice.actions;

export default patchStoreDecorationSlice.reducer;
