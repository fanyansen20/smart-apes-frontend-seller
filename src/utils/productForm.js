export const getPriceWarningMsg = ({ isDiscount, isBundle }) => {
  if (isDiscount) {
    return "You cannot change product price when discount is activated";
  }

  if (isBundle) {
    return "You cannot change product price when Product still in Bundle Promotion";
  }

  return "You can change the product price here";
};

export const getDiscountStatusWarningMsg = ({ isBundle }) => {
  if (isBundle) {
    return "You cannot change discount status when Product still in Bundle Promotion";
  }

  return "You can change discount status here";
};

export const getDiscountPriceWarningMsg = ({ isBundle }) => {
  if (isBundle) {
    return "You cannot change discount price when Product still in Bundle Promotion";
  }

  return "You can change the product price (after discount) here";
};
