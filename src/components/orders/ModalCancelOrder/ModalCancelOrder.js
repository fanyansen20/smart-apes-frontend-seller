// React
import { useState, useCallback } from "react";
import { axiosInstance } from "../../../config/api";
import { useSnackbar } from "notistack";
import { object, string } from "yup";

// MUI
import { Modal, Backdrop, Fade, Box, Button } from "@mui/material";

// Styles
import classes from "./ModalCancelOrder.module.scss";

// Components
import TextArea from "../../TextArea";
import SelectSearch from "../../SelectSearch/SelectSearch";

// Assets
import { ReactComponent as AstronautCancelOrder } from "../../../assets/images/astronaut-cancel-order.svg";

// Constant
const cancelOptions = [
  { label: "Out of stock", value: "OUT_OF_STOCK" },
  { label: "Price Mistake", value: "PRICE_MISTAKE" },
  { label: "Damaged Product", value: "DAMAGE_PRODUCT" },
  { label: "Others", value: "OTHERS" },
];

const ModalCancelOrder = ({
  openModalCancel,
  handleCloseModalCancel,
  orderId,
  getOrders,
}) => {
  const [reason, setReason] = useState();
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState({
    selectedReason: "",
    description: "",
  });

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

  // Handle change description
  const handleChangeDescription = (e) => {
    setDescription(e.target.value);
  };

  // Yup schema
  let validationSchema = object({
    selectedReason: string().required("Plese select your reason"),
    description: string().required("Please insert your message"),
  });

  // Handle submit
  const handleSubmit = async () => {
    try {
      // Clear errors
      setErrors({
        selectedReason: "",
        description: "",
      });

      // Validate input
      const selectedReason = reason?.value;
      await validationSchema
        .validate({ selectedReason, description }, { abortEarly: false })
        .catch(function (e) {
          let _errors = {};

          for (let i = 0; i < e.inner.length; i++) {
            _errors[e.inner[i].path] = e.inner[i].message;
          }

          setErrors(_errors);
          throw new Error(e);
        });

      // Set payload
      const payload = {
        reason: reason.value,
        message: description,
      };

      await axiosInstance.post(`/shop-orders/${orderId}/cancel`, payload);

      enqueueSnackbar("Order cancelled successfully", {
        actionSnackBar,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      await getOrders();
      handleCloseModalCancel();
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
      open={openModalCancel}
      onClose={handleCloseModalCancel}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalCancel}>
        <Box>
          <AstronautCancelOrder />
          <p className={classes.modalTitle}>Tell Us Why</p>
          <section>
            <div className={classes.label}>
              <p>
                Why do you want to cancel this order?<span>*</span>
              </p>
            </div>
            <div>
              <SelectSearch
                options={cancelOptions}
                selected={reason}
                setSelected={setReason}
                placeholder="Select your reason"
              />
            </div>
            {errors?.selectedReason && (
              <p className={classes.errorText}>{errors.selectedReason}</p>
            )}
          </section>
          <section>
            <div className={classes.label}>
              <p>
                Tell us your reason why<span>*</span>
              </p>
            </div>
            <div>
              <TextArea
                height={75}
                placeholder="Write the reason"
                onChange={handleChangeDescription}
                value={description}
              />
            </div>
            {errors?.description && (
              <p className={classes.errorText}>{errors.description}</p>
            )}
          </section>
          <div className={classes.btnGroup}>
            <Button
              onClick={handleCloseModalCancel}
              className={classes.btnCancel}
              variant="outlined"
            >
              <p>Cancel</p>
            </Button>
            <Button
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
              <p>Confirm</p>
            </Button>
          </div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalCancelOrder;
