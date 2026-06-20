import { axiosInstance } from "../../config/api";

export const getRequestDetails = async (shopId, withdrawRequestId) => {
  try {
    const requestDetailsData = axiosInstance.get(
      `/shops/${shopId}/withdraw/request/${withdrawRequestId}`
    );

    return requestDetailsData;
  } catch (error) {
    return error.response;
  }
};
