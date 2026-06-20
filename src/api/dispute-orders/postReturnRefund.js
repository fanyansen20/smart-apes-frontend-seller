import { axiosInstance } from "../../config/api";

/**
 * @typedef {{
 * postalCode: string
 * streetAddress: string
 * consigneeName: string
 * consigneePhoneNumber: string
 * }} CustomReturnType
 */

/**
 * @typedef {{
 * actionBy: string
 * customReturnShipment?: CustomReturnType
 * }} ReturnRefundPayload
 */

/**
 * @param {string} disputedOrderId
 * @param {ReturnRefundPayload} payload
 */
export const postReturnRefund = async (disputedOrderId, payload) => {
  try {
    await axiosInstance.post(
      `/disputed-orders/${disputedOrderId}/return-refund`,
      payload
    );
  } catch (error) {
    throw new Error(error);
  }
};
