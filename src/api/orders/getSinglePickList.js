import { axiosInstance } from "../../config/api";

export const getSinglePickList = async (orderId) => {
  try {
    const pickList = await axiosInstance.get(
      `/shop-orders/${orderId}/picklist`,
      {
        responseType: "blob",
      }
    );

    return pickList;
  } catch (error) {
    throw new Error(error);
  }
};
