export const ADDRESS_RADIO_OPTIONS = [
  { label: "Default Address", query: "default" },
  { label: "Custom Address", query: "custom" },
];

export const DEFAULT_COUNTRY = {
  phonePrefix: "+65",
  code: "SG",
  name: "Singapore",
};

export const SHIPMENT_METHOD = [
  { label: "Drop Off", value: "DROP_OFF" },
  { label: "Pickup by Courier", value: "PICK_UP" },
];

export const ORDER_STATE = {
  PENDING: "New Order",
  EXPIRED: "Order Expired",
  PROCESSING: "Processing",
  DELIVERING: "Delivering",
  DELIVERED: "Waiting for Buyer Confirmation",
  ORDER_COMPLETE: "Completed",
  ORDER_CANCEL: "Cancelled",
  ORDER_DISPUTED: "Disputed",
};

export const PROCESSING_STATE = {
  PACKING: { param: "PACKING", actionButton: "Finish Packing" },
  READY_TO_DELIVER: {
    param: "READY TO DELIVER",
    actionButton: "Start Delivering",
  },
  WAITING_FOR_PICKUP: { param: "WAITING FOR PICKUP", actionButton: null },
  WAITING_TO_DROP_OFF: { param: "WAITING TO DROP OFF", actionButton: null },
};
