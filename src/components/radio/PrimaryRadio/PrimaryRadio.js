import { FormControlLabel, Radio } from "@mui/material";
import classes from "./PrimaryRadio.module.scss";

/**
 * @param {{
 * value: string
 * label: HTMLElement
 * }} props
 * @returns {JSX.Element}
 */
const PrimaryRadio = ({ value, label = "", ...restParam }) => {
  return (
    <FormControlLabel
      {...restParam}
      value={value}
      control={<Radio classes={{ checked: classes.checked }} />}
      label={label}
    />
  );
};

export default PrimaryRadio;
