import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = (history_id) =>
  `products/mass-upload/histories/${history_id}/error`;
const CONFIG = {
  responseType: "blob",
};

const initialState = {
  data: null,
  fileName: "",
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchMassUploadHistoryErrorFile = createAsyncThunk(
  "products/mass-upload/histories/error",
  async ({ history_id }) => {
    const response = await axiosInstance.get(GET_URL(history_id), CONFIG);
    return response.data;
  }
);

const getMassUploadHistoryErrorFile = createSlice({
  name: "MassUploadHistoryErrorFile",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
    resetData: (state) => {
      state.data = null;
      state.fileName = "";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchMassUploadHistoryErrorFile.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchMassUploadHistoryErrorFile.fulfilled, (state, action) => {
        const { payload } = action;
        const { fileDate } = action.meta.arg;

        const filename = `SmartApes Mass Upload Error List ${fileDate}`;

        const a = document.createElement("a");
        const downloadMassUploadHistoryErrorFile = (blob) => {
          a.href = window.URL.createObjectURL(blob);
          a.download = filename;
          a.click();
        };

        downloadMassUploadHistoryErrorFile(payload);
        // Add any fetched data to the array
        state.status = "succeeded";
        state.fileName = filename;
        state.data = payload;
        state.loading = false;
      })
      .addCase(fetchMassUploadHistoryErrorFile.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { resetData, resetStatus } = getMassUploadHistoryErrorFile.actions;

export default getMassUploadHistoryErrorFile.reducer;
