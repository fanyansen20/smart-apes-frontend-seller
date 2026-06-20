import { addMonths, subMonths, format as formatDate } from "date-fns";

export const getRangeMonthsData = ({
  currentDate,
  direction,
  format,
  longRange,
}) => {
  const months = [];

  for (let i = 0; i < longRange; i++) {
    const directionDate = () => {
      if (direction === "next") {
        return addMonths(currentDate, i);
      }

      if (direction === "previous") {
        return subMonths(currentDate, i);
      }
    };
    const month = formatDate(directionDate(), format);
    months.push(month);
  }

  if (direction === "previous") {
    months.reverse();
  }

  return months;
};
