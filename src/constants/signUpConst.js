// For SelectionForm.js
export const PRODUCT_TYPE_KEYS = [
  "is_selling_physical_product",
  "is_selling_course",
];
export const PRODUCT_TYPE_OPTIONS = [
  "Physical Products ✏️",
  "Online Courses 🔊",
];
export const PRODUCT_TYPE_DESCS = [
  `You’ll be able to sell your Physical Products in this section like
  Pencil, Pen, etc.`,
  `You’ll be able to sell your Online Tuition in this section.`,
];

// For Terms of Services
export const SITE_KEY = process.env.REACT_APP_GOOGLE_CAPTCHA_SITE_KEY;

// For Sign Up Validation Schema
export const EMAIL_REGEX =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
