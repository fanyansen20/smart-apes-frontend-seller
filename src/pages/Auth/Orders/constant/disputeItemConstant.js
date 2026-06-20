export const ACTION_DROPDOWN = [
  { label: "Refund Only", param: "REFUND", disabled: false },
  { label: "Return and Refund", param: "RETURN_REFUND", disabled: false },
  { label: "Replacement Only", param: "REPLACEMENT", disabled: true },
  {
    label: "Return and Replacement",
    param: "RETURN_REPLACEMENT",
    disabled: true,
  },
  { label: "Reject Refund", param: "REJECT_REFUND", disabled: false },
  { label: "Raise to Agent", param: "RAISE", disabled: true },
];

export const REJECT_REFUND_OPTIONS = [
  { label: "Buyer didn't provide sufficient evidence" },
  { label: "Buyer want to cancel the refund request" },
];

export const ACCEPTED_PHOTO_TYPE = {
  "image/*": [".jpeg", ".png", ".webp"],
};

export const ACCEPTED_VIDEO_TYPE = {
  "video/mp4": [".mp4", ".MP4"],
  "video/mkv": [".mkv", ".MKV"],
  "video/avi": [".avi", ".AVI"],
};

export const ADDRESS_TYPE = {
  DEFAULT: "DEFAULT",
  CUSTOM: "CUSTOM",
};
