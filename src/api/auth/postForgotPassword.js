import { axiosInstance } from "../../config/api";

export const postForgotPassword = async (payload) => {
  try {
    const resForgotPassword = await axiosInstance.post(
      `/shop-user-auth/forgot-password`,
      payload
    );

    return resForgotPassword;
  } catch (error) {
    throw new Error(error?.response?.data?.message ?? error);
  }
};
