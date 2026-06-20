import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import id from "date-fns/locale/id";
import { DateTimePicker } from "@mui/x-date-pickers";
import { renderTimeViewClock } from "@mui/x-date-pickers";

const DateTime = ({ ...props }) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={id}>
      <DateTimePicker
        {...props}
        viewRenderers={{
          hours: renderTimeViewClock,
          minutes: renderTimeViewClock,
          seconds: renderTimeViewClock,
        }}
        sx={{
          width: "100%",
          "& .MuiInputBase-root": {
            paddingRight: 2,
            "& .MuiInputBase-input": {
              padding: 1.1,
            },
          },
        }}
      />
    </LocalizationProvider>
  );
};

export default DateTime;
