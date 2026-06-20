import { axiosInstance } from "../../config/api";

export const getMultipleDeliveryLabel = async (orderIds) => {
  try {
    const deliveryLabels = await axiosInstance.post(
      `/shop-orders/bulk/delivery-label`,
      { order_ids: orderIds },
      {
        responseType: "blob",
      }
    );

    return deliveryLabels;
  } catch (error) {
    throw new Error(error);
  }
};
