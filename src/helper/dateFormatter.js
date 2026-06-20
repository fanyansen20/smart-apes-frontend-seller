import moment from "moment";

/**
 * Format number to currency
 * @param {Object} options currency formatting options
 * @param {string} options.value - Value to be formatted, default = now.
 * @param {string} options.formatting - Format pattern from moment, default = "D MMMM YYYY" / 1 January 2000.
 * @returns {string}
 */
export const dateFormatter = ({
  value = new Date(),
  formatting = "D MMMM YYYY",
} = {}) => {
  return moment(value).format(formatting);
};
