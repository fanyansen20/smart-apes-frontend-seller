// React
import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { axiosInstance } from "../../../config/api";
import { setShopData } from "../../../store/auth/authSlice";
import { useSnackbar } from "notistack";

// MUI
import { Modal, Fade, Box, Grid, Backdrop, Button } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";

// Components
import InputTextField from "../../../pages/Auth/Settings/components/Form/InputTextField/InputTextField";

// Styles
import classes from "../ModalStockAlert/ModalStockAlertStore.module.scss";

const ModalStockAlertStore = ({ open, handleClose, getProducts }) => {
  const [minStock, setMinStock] = useState();
  const dispatch = useDispatch();

  // Get email address
  const shopData = useSelector((store) => store.auth);

  // Handle change min stock
  const handleChangeMinStock = (e) => {
    setMinStock(e.target.value);
  };

  // Handle submit data
  const handleSubmit = async () => {
    try {
      const body = {
        stock_alert_minimum_qty: minStock ? parseInt(minStock) : "",
      };

      const res = await axiosInstance.patch(
        `/shops/${shopData.shopData.id}`,
        body
      );
      dispatch(setShopData(res.data));

      // Send notification
      enqueueSnackbar("Store stock alert updated successfully", {
        action,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      // Refetch product
      getProducts();

      // Close modal
      handleClose();
    } catch (error) {
      // Send notification
      enqueueSnackbar("Unable to update store stock alert", {
        action,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    }
  };

  // Set initial data
  useEffect(() => {
    setMinStock(shopData?.shopData?.stock_alert_minimum_qty);
  }, []); //eslint-disable-line

  // Snackbar
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const action = useCallback(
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

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={open}
      onClose={handleClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={open}>
        <Box>
          <Grid container>
            <Grid item md={12} xs={12}>
              <p className={classes.modalTitle}>Store Stock Alert</p>
              <p className={classes.modalSubtitle}>
                This features will help you to notify which product is low on
                stock.
              </p>
            </Grid>
            <Grid className={classes.content} item md={12} xs={12}>
              <section className={classes.setStock}>
                <h5>Set your Stock Alert</h5>
                <InputTextField
                  value={minStock}
                  handleChange={handleChangeMinStock}
                />
              </section>
              <section className={classes.disclaimer}>
                <InfoIcon />
                <p>
                  Once you update the Store Stock Alert, all products will
                  follow your store stock alert setting
                </p>
              </section>
              <section className={classes.information}>
                Product that have a Stock Alert will get notify through the
                email. Your current email is{" "}
                <span className={classes.email}>
                  {shopData?.userData?.email || "user@mail.com"}
                </span>
                . Please make sure your email is active and keep up-to-date so
                buyers can order the product.
              </section>
            </Grid>
            <Grid className={classes.content} item md={12} xs={12}>
              <div className={classes.btnGroup}>
                <Button onClick={handleClose} className={classes.btnCancel}>
                  Cancel
                </Button>
                <Button onClick={handleSubmit} className={classes.btnSubmit}>
                  Confirm
                </Button>
              </div>
            </Grid>
          </Grid>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalStockAlertStore;
