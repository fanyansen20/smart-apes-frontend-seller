import { axiosInstance } from "../../config/api";

export const postResetPassword = async (token, payload) => {
  try {
    const resResetPassword = await axiosInstance.post(
      `/shop-user-auth/reset-password?token=${token}`,
      payload
    );

    return resResetPassword;
  } catch (error) {
    throw new Error(error?.response?.data?.message ?? error);
  }
};
