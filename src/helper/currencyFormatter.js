import numeral from "numeral";

/**
 * Format number to currency
 * @param {Object} options currency formatting options
 * @param {number} options.value - Value to be formatted, default = 0.
 * @param {string} options.currency - Currency symbol, default = S$.
 * @param {string} options.formatting - Format pattern from numeral, default = 0,0.00.
 * @param {boolean} options.isNegative - Add (-) minus sign in return string, default false.
 * @returns {string}
 */
export const currencyFormatter = ({
  value = 0,
  currency = "S$",
  formatting = "0,0.00",
  isNegative = false,
} = {}) => {
  if (value === 0) return "-";

  // Handle negative value
  if (value < 0) {
    const absoluteValue = Math.abs(value);
    return "-" + currency + numeral(absoluteValue).format(formatting);
  }

  const formatString = currency + numeral(value).format(formatting);
  const formatResult = isNegative ? `-${formatString}` : formatString;

  return formatResult;
};
