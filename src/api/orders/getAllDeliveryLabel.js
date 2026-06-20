import { axiosInstance } from "../../config/api";

export const getAllDeliveryLabel = async () => {
  try {
    const deliveryLabel = await axiosInstance.get(
      `/shop-orders/bulk/delivery-label/all`,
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
