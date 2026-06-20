import { axiosInstance } from "../../config/api";

export const getProcessingRequest = async (shopId) => {
  try {
    const processingRequestData = axiosInstance.get(
      `/shops/${shopId}/withdraw/request/processing`
    );

    return processingRequestData;
  } catch (error) {
    return error.response;
  }
};
