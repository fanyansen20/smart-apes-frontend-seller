import { axiosInstance } from "../../config/api";

export const getSingleDeliveryLabel = async (orderId) => {
  try {
    const deliveryLabel = await axiosInstance.get(
      `/shop-orders/${orderId}/delivery-label`,
      {
        responseType: "blob",
      }
    );

    return deliveryLabel;
  } catch (error) {
    const errorResponse = await error?.response?.data?.text();
    throw new Error(errorResponse);
  }
};
