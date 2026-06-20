import { axiosInstance } from "../config/api";

export const validateZipCode = async (zipCode) => {
  try {
    await axiosInstance.get(`/locations/zip-codes/${zipCode}`);
    return true;
  } catch (error) {
    return false;
  }
};
