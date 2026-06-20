import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";
import moment from "moment";
import { downloadFileFromUrl } from "../../utils";

const GET_URL = (category_ids) =>
  `products/mass-upload/template/categories/${category_ids}`;
const CONFIG = {
  responseType: "blob",
};
const DATE_TODAY = moment().format("YYYY-MM-DD");

const initialState = {
  data: null,
  categoryLabel: "",
  fileName: "",
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchProductsTemplateByCategoryIds = createAsyncThunk(
  "products/mass-upload/template/categories/category_ids",
  async ({ category_ids }) => {
    const response = await axiosInstance.get(GET_URL(category_ids), CONFIG);
    return response.data;
  }
);

const getProductsTemplateByCategoryIds = createSlice({
  name: "productsTemplateByCategoryIds",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
      state.error = null;
    },
    resetData: (state) => {
      state.data = null;
      state.fileName = "";
      state.categoryLabel = "";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProductsTemplateByCategoryIds.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(
        fetchProductsTemplateByCategoryIds.fulfilled,
        (state, action) => {
          const { payload } = action;
          const { selectedCategoryLabel } = action.meta.arg;

          const filename = `SmartApes Mass Upload Template ${DATE_TODAY}`;

          downloadFileFromUrl(payload, filename);
          // Add any fetched data to the array
          state.status = "succeeded";
          state.fileName = filename;
          state.categoryLabel = selectedCategoryLabel;
          state.data = payload;
          state.loading = false;
        }
      )
      .addCase(fetchProductsTemplateByCategoryIds.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { resetData, resetStatus } =
  getProductsTemplateByCategoryIds.actions;

export default getProductsTemplateByCategoryIds.reducer;
