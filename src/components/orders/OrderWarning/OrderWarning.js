import ErrorIcon from "@mui/icons-material/Error";
import { Grid } from "@mui/material";
import classes from "./OrderWarning.module.scss";

/**
 * @param {object} props - OrderWarning component props
 * @param {JSX.Element} props.content - OrderWarning message
 * @param {{type: "info" | "error" | "primary"}} props.type - Type of order warning.
 * @param {number} props.length - Order warning grid length (0-12).
 * @returns {JSX.Element}
 */
const OrderWarning = ({ content, type = "info", length = 6 }) => {
  return (
    <Grid container>
      <Grid item md={length} xs={length}>
        <section className={classes[`orderWarning__${type}`]}>
          <ErrorIcon fontSize="12" />
          {content}
        </section>
      </Grid>
    </Grid>
  );
};

export default OrderWarning;
