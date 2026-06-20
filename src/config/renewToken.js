import { axiosInstance, refreshTokenUrl } from "./api";

export const renewToken = async (refreshToken) => {
  const response = await axiosInstance.post(refreshTokenUrl, {
    refresh_token: refreshToken,
  });

  const newAccessToken = response?.data?.access;
  const newRefreshToken = response?.data?.refresh;

  return [newAccessToken, newRefreshToken];
};
