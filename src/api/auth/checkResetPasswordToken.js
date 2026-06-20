import { axiosInstance } from "../../config/api";

export const checkResetPasswordToken = async (token) => {
  try {
    const resTokenStatus = await axiosInstance.get(
      `/shop-user-auth/reset-password-token/${token}`
    );

    return resTokenStatus;
  } catch (error) {
    throw new Error(error?.response?.data?.message ?? error);
  }
};
