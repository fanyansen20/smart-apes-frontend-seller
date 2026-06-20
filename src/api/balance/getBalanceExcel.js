import { axiosInstance } from "../../config/api";
import { store } from "../../config/store";

/**
 * @param {string} transactionStatus - PENDING | COMPLETED | FAILED
 * @param {string} transactionType - SALES INCOME | WITHDRAW | PICKUP DELIVERY FEE
 * @param {string} sort
 * @returns {Blob}
 */
export const getBalanceExcel = async (
  transactionStatus,
  transactionType,
  sort
) => {
  try {
    const { auth } = store.getState() || {};

    const params = new URLSearchParams();
    if (transactionStatus) params.append("status", transactionStatus);
    if (transactionType) params.append("trans_type", transactionType);
    if (sort) params.append("sort_by", sort);

    const paramsString = params.toString() ? `?${params.toString()}` : "";

    const balanceExcel = await axiosInstance.get(
      `/shops/${auth?.shopData?.id}/balance/transactions/export/excel${paramsString}`,
      {
        responseType: "blob",
      }
    );

    return balanceExcel;
  } catch (error) {
    throw new Error(error);
  }
};
