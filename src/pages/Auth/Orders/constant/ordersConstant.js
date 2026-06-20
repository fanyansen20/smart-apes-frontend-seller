import PhysicalIcon from "../../../../assets/icons/physical-order.svg";
// import DigitalIcon from "../../../../assets/icons/digital-order.svg";
// import TuitionIcon from "../../../../assets/icons/tuition-order.svg";
// import CourseIcon from "../../../../assets/icons/course-order.svg";
import { ReactComponent as BoxIcon } from "../../../../assets/icons/box.svg";
import { ReactComponent as CartIcon } from "../../../../assets/icons/cart-box.svg";
import { ReactComponent as HandoverIcon } from "../../../../assets/icons/hand-box.svg";

export const CATEGORIES = [
  { label: "Physical Orders", icon: PhysicalIcon },
  // { label: "Digital Orders", icon: DigitalIcon },
  // { label: "Tuition Services", icon: TuitionIcon },
  // { label: "Online Courses", icon: CourseIcon },
];

export const ORDER_STATE = [
  { label: "All Orders", param: null },
  { label: "New Order", param: "PENDING" },
  {
    label: "Processing",
    param: "PROCESSING",
    bulkAction: {
      PACKING: "Bulk Packing",
      READY_TO_DELIVER: "Bulk Delivering",
    },
  },
  { label: "Delivering", param: "DELIVERING" },
  {
    label: "Waiting for Confirmation",
    param: "DELIVERED",
  },
  { label: "Completed Order", param: "ORDER_COMPLETE" },
  { label: "Cancelled Order", param: "ORDER_CANCEL" },
  { label: "Refund Order", param: "ORDER_REFUND" },
];

export const TIME_DROPDOWN = [
  { label: "Newest Order", param: "created_at:desc" },
  { label: "Oldest Order", param: "created_at:asc" },
];

export const SEARCH_DROPDOWN = [
  { label: "Order Number", param: "ORDER_NUMBER" },
  { label: "Tracking Code", param: "TRACKING_NUMBER" },
  { label: "Buyer Name", param: "BUYER_NAME" },
  { label: "Product Name", param: "PRODUCT_TITLE" },
];

export const DELIVERY_DROPDOWN = [
  { label: "NinjaVan", param: "NINJAVAN" },
  { label: "Seller's Fleet", param: "SHOP_FLEET" },
];

export const FULFILLMENT_DROPDOWN = [
  { label: "SLA Breach", param: "BREACH" },
  { label: "SLA about to Breach", param: "ABOUT_TO_BREACH" },
];

export const PROCESSING_SUB_STATUS = [
  {
    label: "To Pack",
    param: "PACKING",
    searchParam: "processing_status=PACKING",
    icon: <BoxIcon />,
  },
  {
    label: "To Arrange Shipment",
    param: "READY_TO_DELIVER",
    searchParam: "processing_status=READY_TO_DELIVER",
    icon: <CartIcon />,
  },
  {
    label: "To Handover",
    param: "WAITING_FOR_PICKUP",
    searchParam:
      "processing_status[in]=WAITING_FOR_PICKUP&processing_status[in]=WAITING_TO_DROP_OFF",
    icon: <HandoverIcon />,
  },
];
