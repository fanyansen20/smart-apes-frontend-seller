// React
import { useCallback } from "react";
import { axiosInstance } from "../../../config/api";
import { useSnackbar } from "notistack";

// MUI
import { Modal, Backdrop, Fade, Box, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

// Styles
import classes from "./ModalRespond.module.scss";

// Components
import TextArea from "../../TextArea";
import InputTextField from "../../form/InputTextField/InputTextField";

// Cancel Reason
const getCancelReason = (status) => {
  switch (status) {
    case "CHANGE_ORDER":
      return "I need to change the order";
    case "CHANGE_DELIVERY":
      return "I need to change the delivery";
    case "SELLER_PROBLEM":
      return "I have a problem with the seller";
    default:
      return "Other reason";
  }
};

const ModalRespond = ({
  openModalRespond,
  handleCloseModalRespond,
  orderId,
  cancellation,
  getOrders,
}) => {
  // Snackbar
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const actionSnackBar = useCallback(
    (snackbarId) => (
      <>
        <Button
          sx={{ color: "white", textTransform: "none" }}
          size="small"
          onClick={() => {
            closeSnackbar(snackbarId);
          }}
        >
          Dismiss
        </Button>
      </>
    ),
    [closeSnackbar]
  );

  // Handle approve cancellation
  const handleSubmit = async () => {
    try {
      await axiosInstance.post(`/shop-orders/${orderId}/cancellation/approve`);

      enqueueSnackbar("Order cancelled successfully", {
        actionSnackBar,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      await getOrders();
      handleCloseModalRespond();
    } catch (error) {
      enqueueSnackbar("Failed to approve cancellation", {
        actionSnackBar,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    }
  };

  // Handle reject cancellation and proceed delivery
  const handleReject = async () => {
    try {
      await axiosInstance.post(`/shop-orders/${orderId}/cancellation/reject`);
      await axiosInstance.post(`/shop-orders/${orderId}/deliver`);

      enqueueSnackbar("Cancellation rejected and proceeded to delivery", {
        actionSnackBar,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      await getOrders();
      handleCloseModalRespond();
    } catch (error) {
      enqueueSnackbar("Failed to update order status", {
        actionSnackBar,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    }
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalRespond}
      onClose={handleCloseModalRespond}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalRespond}>
        <Box>
          <div className={classes.modalHeader}>
            <p className={classes.modalTitle}>Respond Cancellation</p>
            <IconButton onClick={handleCloseModalRespond}>
              <CloseIcon />
            </IconButton>
          </div>
          <section>
            <div className={classes.label}>
              <p>Buyers reason why they cancel the order</p>
            </div>
            <div>
              <InputTextField
                value={getCancelReason(cancellation?.cancel_reason)}
                disabled
              />
            </div>
          </section>
          <section>
            <div className={classes.label}>
              <p>Notes from Buyer</p>
            </div>
            <div>
              <TextArea
                height={75}
                value={cancellation?.cancel_message}
                disabled
              />
            </div>
          </section>
          <div className={classes.btnGroup}>
            <Button
              fullWidth
              onClick={handleSubmit}
              className={classes.btnConfirm}
              variant="outlined"
              sx={{
                "&.Mui-disabled": {
                  background: "#E7E7E7 !important",
                  color: "#BDBDBD !important",
                  border: "none !important",
                },
              }}
            >
              <p>Yes, Confirm Cancellation</p>
            </Button>
            <Button
              fullWidth
              onClick={handleReject}
              className={classes.btnCancel}
              variant="outlined"
            >
              <p>No, Proceed to Delivery</p>
            </Button>
          </div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalRespond;
