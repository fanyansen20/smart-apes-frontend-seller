import { axiosInstance } from "../../config/api";

export const patchStock = async (productId, payload) => {
  try {
    const resStock = await axiosInstance.patch(
      `/products/${productId}/stock`,
      payload
    );

    return resStock;
  } catch (error) {
    throw new Error(
      JSON.stringify({
        code: error.response.status,
        message: error.response.data.message,
      })
    );
  }
};
