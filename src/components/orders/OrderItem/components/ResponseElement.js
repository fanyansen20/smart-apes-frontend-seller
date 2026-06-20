import InfoIcon from "@mui/icons-material/Info";
import classes from "./ResponseElement.module.scss";

const ResponseElement = ({ status, data, cancellation }) => {
  switch (status) {
    case "PENDING":
      return (
        <>
          <p className={classes.responseText}>Response Before</p>
          <p className={classes.responseTime}>{data}</p>
        </>
      );
    case "ORDER_CANCEL":
      return (
        <div className={classes.cancelHeader}>
          <InfoIcon />
          <p>{getCancellationInfo(cancellation)}</p>
        </div>
      );

    default:
      return <div></div>;
  }
};

const getCancellationInfo = (cancellation) => {
  switch (cancellation?.created_by) {
    case "SYSTEM":
      return "Cancelled by Ninjavan";
    case "SELLER":
      return "Cancelled by You";
    case "USER":
      return "Cancelled by Buyer";
    default:
      return "Order Cancelled";
  }
};

export default ResponseElement;
