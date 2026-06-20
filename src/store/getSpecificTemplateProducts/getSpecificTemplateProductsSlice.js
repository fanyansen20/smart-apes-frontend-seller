import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";
import moment from "moment";
import { downloadFileFromUrl } from "../../utils";

const GET_URL = (category_id) =>
  `products/mass-upload/template/specific/${category_id}`;
const CONFIG = {
  responseType: "blob",
};
const DATE_TODAY = moment().format("YYYY-MM-DD");

const initialState = {
  data: null,
  categoryName: "",
  fileName: "",
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchSpecificTemplateProducts = createAsyncThunk(
  "products/mass-upload/template/specific/category_id",
  async ({ category_id }) => {
    const response = await axiosInstance.get(GET_URL(category_id), CONFIG);
    return response.data;
  }
);

const getSpecificTemplateProductsSlice = createSlice({
  name: "specificTemplateProducts",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
    resetData: (state) => {
      state.data = null;
      state.fileName = "";
      state.categoryName = "";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchSpecificTemplateProducts.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchSpecificTemplateProducts.fulfilled, (state, action) => {
        const { payload } = action;
        const { selectedCategoryName } = action.meta.arg;

        const filename = `SmartApes Mass Upload ${selectedCategoryName} Template ${DATE_TODAY}`;

        downloadFileFromUrl(payload, filename);
        // Add any fetched data to the array
        state.status = "succeeded";
        state.fileName = filename;
        state.categoryName = selectedCategoryName;
        state.data = payload;
        state.loading = false;
      })
      .addCase(fetchSpecificTemplateProducts.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { resetData, resetStatus } =
  getSpecificTemplateProductsSlice.actions;

export default getSpecificTemplateProductsSlice.reducer;
