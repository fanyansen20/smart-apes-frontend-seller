import { axiosInstance } from "../../config/api";

export const getAllPicklist = async () => {
  try {
    const pickList = await axiosInstance.get(`/shop-orders/bulk/picklist/all`, {
      responseType: "blob",
    });

    return pickList;
  } catch (error) {
    const errorResponse = await error?.response?.data?.text();
    throw new Error(errorResponse);
  }
};
