import { ReactComponent as ReplacementIcon } from "../../../../assets/icons/box-new.svg";
import { ReactComponent as ReturnIcon } from "../../../../assets/icons/box-return.svg";
import { ReactComponent as OngoingIcon } from "../../../../assets/icons/box-time.svg";

export const DISPUTED_ORDER_STATUS = {
  REFUND_INITIATED: "REFUND_INITIATED",
  REFUND_ISSUED: "REFUND_ISSUED",
  REFUND_REJECTED: "REFUND_REJECTED",

  RETURN_REJECTED: "RETURN_REJECTED",
  RETURN_INITIATED: "RETURN_INITIATED",
  RETURN_DELIVERING: "RETURN_DELIVERING",
  RETURN_DELIVERED: "RETURN_DELIVERED",
  RETURN_ACKNOWLEDGED: "RETURN_ACKNOWLEDGED",

  DISPUTE_IN_PROGRESS: "DISPUTE_IN_PROGRESS",

  REPLACEMENT_INITIATED: "REPLACEMENT_INITIATED",
  REPLACEMENT_DELIVERING: "REPLACEMENT_DELIVERING",
  REPLACEMENT_DELIVERED: "REPLACEMENT_DELIVERED",

  REPLACEMENT_DELIVERY_ACKNOWLEDGED: "REPLACEMENT_DELIVERY_ACKNOWLEDGED",

  CLOSED: "CLOSED",
};

export const DISPUTE_CATEGORIES = [
  { label: "All", param: "" },
  { label: "Refund Initiated", param: DISPUTED_ORDER_STATUS.REFUND_INITIATED },
  { label: "Refund Issued", param: DISPUTED_ORDER_STATUS.REFUND_ISSUED },
  {
    label: "Dispute in Progress",
    param: DISPUTED_ORDER_STATUS.DISPUTE_IN_PROGRESS,
  },
  { label: "Reject", param: "REJECTED" },
  { label: "Closed", param: DISPUTED_ORDER_STATUS.CLOSED },
];

export const GROUPED_DISPUTED_CATEGORIES = {
  REFUND_INITIATED: [DISPUTED_ORDER_STATUS.REFUND_INITIATED],
  REFUND_ISSUED: [DISPUTED_ORDER_STATUS.REFUND_ISSUED],
  ONGOING: [DISPUTED_ORDER_STATUS.DISPUTE_IN_PROGRESS],
  RETURN_IN_PROGRESS: [
    DISPUTED_ORDER_STATUS.RETURN_INITIATED,
    DISPUTED_ORDER_STATUS.RETURN_DELIVERING,
    DISPUTED_ORDER_STATUS.RETURN_DELIVERED,
    DISPUTED_ORDER_STATUS.RETURN_ACKNOWLEDGED,
  ],
  REPLACEMENT_IN_PROGRESS: [
    DISPUTED_ORDER_STATUS.REPLACEMENT_INITIATED,
    DISPUTED_ORDER_STATUS.REPLACEMENT_DELIVERING,
    DISPUTED_ORDER_STATUS.REPLACEMENT_DELIVERED,
  ],
  REJECTED: [
    DISPUTED_ORDER_STATUS.REFUND_REJECTED,
    DISPUTED_ORDER_STATUS.RETURN_REJECTED,
  ],
  CLOSED: [DISPUTED_ORDER_STATUS.CLOSED],
};

export const IN_PROGRESS_SUB_STATUS = [
  {
    label: "Ongoing Dispute",
    param: "ONGOING",
    icon: <OngoingIcon />,
  },
  {
    label: "Return in Progress",
    param: "RETURN_IN_PROGRESS",
    icon: <ReturnIcon />,
  },
  {
    label: "Replacement in Progress",
    param: "REPLACEMENT_IN_PROGRESS",
    icon: <ReplacementIcon />,
  },
];

export const SEARCH_DROPDOWN = [
  { label: "Order Number", param: "ORDER_NUMBER" },
  { label: "Tracking Code", param: "TRACKING_NUMBER" },
  { label: "Buyer Name", param: "BUYER_NAME" },
  { label: "Product Name", param: "PRODUCT_TITLE" },
];

export const FULFILLMENT_DROPDOWN = [
  { label: "SLA Breach", param: "BREACH" },
  { label: "SLA about to Breach", param: "ABOUT_TO_BREACH" },
];
