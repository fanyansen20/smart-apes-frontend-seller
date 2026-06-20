import { axiosInstance } from "../../config/api";

export const getMultiplePickList = async (orderIds) => {
  try {
    const pickLists = await axiosInstance.post(
      `/shop-orders/bulk/picklist`,
      { order_ids: orderIds },
      {
        responseType: "blob",
      }
    );

    return pickLists;
  } catch (error) {
    throw new Error(error);
  }
};
