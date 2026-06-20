import axios from "axios";
import { renewToken } from "./renewToken";

// Create axios instance
export const axiosInstance = axios.create({
  baseURL: process.env.REACT_APP_SERVER_DOMAIN,
});

export const refreshTokenUrl = "/shop-user-auth/refresh-tokens";

// axiosInstance.defaults.headers.common["ngrok-skip-browser-warning"] = "69"; //Enable ngrok

let refreshTokenFunction = undefined;

axiosInstance.interceptors.request.use(
  (config) => {
    const accessToken =
      (localStorage?.token && JSON.parse(localStorage.token)) || null;
    if (accessToken) {
      config.headers["Authorization"] = "Bearer " + accessToken.token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    const originalConfig = error?.config;
    const accessToken =
      (localStorage?.token && JSON.parse(localStorage?.token || {})) || null;
    const refreshToken =
      (localStorage?.refreshToken &&
        JSON.parse(localStorage?.refreshToken || {})) ||
      null;
    const errorCode = error?.response?.status;

    if (!accessToken?.token || errorCode !== 401) {
      return Promise.reject(error);
    }

    // If error 401 when refresh token
    if (errorCode === 401 && error?.config?.url === refreshTokenUrl) {
      localStorage.clear();
      axiosInstance.defaults.headers.common["Authorization"] = "";
      window.location.href = "../login";
    }

    try {
      // Get refresh token
      if (!refreshTokenFunction)
        refreshTokenFunction = renewToken(refreshToken?.token);

      const [newAccessToken, newRefreshToken] = await refreshTokenFunction;

      // Set new access token and refresh token
      axiosInstance.defaults.headers.common[
        "Authorization"
      ] = `Bearer ${newAccessToken?.token}`;

      // Set token in the local storage
      localStorage.token = JSON.stringify(newAccessToken);
      localStorage.refreshToken = JSON.stringify(newRefreshToken);

      // This is important!, retry the error request.
      try {
        return await axiosInstance.request(originalConfig);
      } catch (error) {
        if (error?.response?.status === 401) throw error;
      }
    } catch (e) {
      localStorage.clear();
      axiosInstance.defaults.headers.common["Authorization"] = "";
      window.location.href = "../login";
    } finally {
      refreshTokenFunction = undefined;
    }
  }
);

// Set Authorization Token Header
export const setAuthToken = (token) => {
  if (token) {
    axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete axiosInstance.defaults.headers.common["Authorization"];
  }
};
