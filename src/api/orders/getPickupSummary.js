import { axiosInstance } from "../../config/api";

/**
 * Get pickup delivery summary details
 * @param {string} summaryId - Transaction ref_id
 * @param {('all' | 'deducted')} details - Type of details
 */
export const getPickupSummary = async (summaryId, details = "all") => {
  try {
    const pickupSummary = axiosInstance.get(
      `/shop-orders/pickup/summary/${summaryId}?details=${details}`
    );

    return pickupSummary;
  } catch (error) {
    throw new Error(error);
  }
};
