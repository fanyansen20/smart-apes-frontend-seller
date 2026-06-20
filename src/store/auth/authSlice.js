import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { axiosInstance, setAuthToken } from "../../config/api";

// Auth State
const initialState = {
  authData: {},
  userData: "",
  shopData: {},
  shopAddress: "",
  token: "",
  refreshToken: "",
  isLoading: false,
  isSessionExpired: false,
  error: "",
};

// Login Function
export const doLogin = createAsyncThunk(
  "auth/doLogin",
  async (arg, thunkAPI) => {
    const { data, captchaKey } = arg;
    const headers = {
      "Content-Type": "application/json",
      "Captcha-Token": captchaKey,
    };

    try {
      const response = await axiosInstance.post("/shop-user-auth/login", data, {
        headers,
      });
      return response?.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error?.response.data.message);
    }
  }
);

const authSlice = createSlice({
  name: "authStore",
  initialState,
  reducers: {
    setSessionExpired: (state) => {
      state.isSessionExpired = true;
    },
    setAuth: (state) => {
      // Set state if window or tab closed
      const getLocalStorage = (item) => {
        const value = localStorage.getItem(`${item}`);

        if (value) {
          return value;
        } else {
          return null;
        }
      };

      state.token = JSON.parse(getLocalStorage("token"));
      state.refreshToken = JSON.parse(getLocalStorage("refreshToken"));
      state.userData = JSON.parse(getLocalStorage("userData"));
      state.shopData = JSON.parse(getLocalStorage("shopData"));
      state.shopAddress = JSON.parse(getLocalStorage("shopAddress"));
    },
    setLoginData: (state, action) => {
      // Set localStorage after login successful
      const authData = action.payload;
      if (authData) {
        localStorage.shopData = JSON.stringify(authData.shop);
        localStorage.userData = JSON.stringify(authData.shop_user);
        localStorage.shopAddress = JSON.stringify(
          authData.default_shop_address
        );
        localStorage.token = JSON.stringify(authData.tokens.access);
        localStorage.refreshToken = JSON.stringify(authData.tokens.refresh);
      }
    },
    setShopData: (state, action) => {
      state.shopData = action.payload;
      localStorage.shopData = JSON.stringify(action.payload);
    },
    setShopAddress: (state, action) => {
      state.shopAddress = action.payload;
    },
    setAxiosToken: (state, action) => {
      // Set header for axios
      setAuthToken(action.payload);
    },
    handleLogout: (state) => {
      // Clear data for logout
      localStorage.clear();
      Object.assign(state, initialState);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(doLogin.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(doLogin.fulfilled, (state, action) => {
        state.isLoading = false;
        state.authData = action.payload;
      })
      .addCase(doLogin.rejected, (state) => {
        state.isLoading = false;
        // console.log(action, "reject slice");
        // state.error = action.error;
      });
  },
});

export const {
  setSessionExpired,
  setAuth,
  setLoginData,
  setShopData,
  setShopAddress,
  setAxiosToken,
  handleLogout,
} = authSlice.actions;

export default authSlice.reducer;
