import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";
import moment from "moment";
import { downloadFileFromUrl } from "../../utils";

const GET_URL = `products/mass-upload/template/general`;
const CONFIG = {
  responseType: "blob",
};
const DATE_TODAY = moment().format("YYYY-MM-DD");

const initialState = {
  data: null,
  fileName: "",
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchGeneralTemplateProducts = createAsyncThunk(
  "products/mass-upload/template/general",
  async () => {
    const response = await axiosInstance.get(GET_URL, CONFIG);
    return response.data;
  }
);

const getGeneralTemplateProductsSlice = createSlice({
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
      .addCase(fetchGeneralTemplateProducts.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchGeneralTemplateProducts.fulfilled, (state, action) => {
        const { payload } = action;
        // const { fileDate } = action.meta.arg;
        const fileName = `SmartApes Mass Upload General Template ${DATE_TODAY}`;

        downloadFileFromUrl(payload, fileName);
        // Add any fetched data to the array
        state.status = "succeeded";
        state.fileName = fileName;
        state.data = payload;
        state.loading = false;
      })
      .addCase(fetchGeneralTemplateProducts.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { resetData, resetStatus } =
  getGeneralTemplateProductsSlice.actions;

export default getGeneralTemplateProductsSlice.reducer;
