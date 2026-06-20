import { axiosInstance } from "../../config/api";

export const MIN_BALANCE_FOR_WITHDRAW = 5;

export const getBalance = async (shopId) => {
  try {
    const balanceData = await axiosInstance.get(`/shops/${shopId}/balance`);

    return balanceData;
  } catch (error) {
    return error.response;
  }
};
