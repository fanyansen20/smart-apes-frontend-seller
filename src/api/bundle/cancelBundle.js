import { axiosInstance } from "../../config/api";

export const cancelBundle = async (bundleId) => {
  try {
    const deleteResponse = await axiosInstance.delete(`/bundles/${bundleId}`);

    return deleteResponse;
  } catch (error) {
    return error.response;
  }
};
