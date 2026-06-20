import { axiosInstance } from "../../config/api";

export const getBundleDetails = async (bundleId) => {
  try {
    const bundles = await axiosInstance.get(`/bundles/${bundleId}`);

    return bundles;
  } catch (error) {
    return error.response;
  }
};
