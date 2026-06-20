import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../config/api";

const GET_URL = ({
  shop_id,
  category,
  search,
  category_tree,
  status,
  minPrice,
  maxPrice,
  stock,
  page,
  limit,
  sort,
}) => {
  const baseUrl = `/shops/${shop_id}/products${
    category ? `/${category}` : ""
  }?`;
  const params = [];

  search && params.push(`search=${encodeURIComponent(search)}`);
  category_tree && params.push(`category_tree[in]=${category_tree}`);
  status && params.push(`status=${status}`);
  minPrice && params.push(`price[gte]=${minPrice}`);
  maxPrice && params.push(`price[lte]=${maxPrice}`);
  stock && params.push(`${stock}`);
  sort && params.push(`sort_by=${sort}`);
  params.push(`page=${page}`);
  params.push(`limit=${limit}`);

  const allParams = params.join("&");
  return baseUrl + allParams;
};

const initialState = {
  data: [],
  total_results: 1,
  status: "idle", //'idle' | 'loading' | 'succeeded' | 'failed'
  loading: false,
  error: null,
};

export const fetchProductsByShopId = createAsyncThunk(
  "shops/products",
  async (args, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get(GET_URL(args));
      return response.data;
    } catch (err) {
      return rejectWithValue(err);
    }
  }
);

const getProductsByShopIdSlice = createSlice({
  name: "ProductsByShopId",
  initialState,
  reducers: {
    resetStatus: (state) => {
      state.status = "idle";
    },
    resetData: (state) => {
      state.data = [];
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProductsByShopId.pending, (state) => {
        state.status = "loading";
        state.loading = true;
      })
      .addCase(fetchProductsByShopId.fulfilled, (state, action) => {
        state.status = "succeeded";
        // Add any fetched data to the array
        const { results, total_results } = action.payload;
        state.data = results;
        state.total_results = total_results;
        state.loading = false;
      })
      .addCase(fetchProductsByShopId.rejected, (state, action) => {
        state.status = "failed";
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

// export const { postAdded, reactionAdded } = postsSlice.actions;

export default getProductsByShopIdSlice.reducer;
