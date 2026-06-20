// React
import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { axiosInstance } from "../../../config/api";
import { useSnackbar } from "notistack";

// MUI
import { Modal, Fade, Box, Grid, Backdrop, Button, Radio } from "@mui/material";
// import InfoIcon from "@mui/icons-material/Info";

// Components
import InputTextField from "../../../pages/Auth/Settings/components/Form/InputTextField/InputTextField";

// Assets
import { ReactComponent as GearIcon } from "../../../assets/icons/gear-wrench.svg";
import { ReactComponent as StoreIcon } from "../../../assets/icons/store.svg";

// Styles
import classes from "../ModalStockAlert/ModalStockAlertProduct.module.scss";
import TextField from "../../input/TextField";

const ModalStockAlertProduct = ({
  open,
  handleClose,
  productData,
  getProductData,
}) => {
  const [productMinimumSettings, setProductMinimumSettings] = useState([]);
  // Manage settings state
  const [selectedSetting, setSelectedSetting] = useState("SHOP");
  const handleChangeSetting = (val) => setSelectedSetting(val);

  // Get email address
  const shopData = useSelector((store) => store.auth);

  // Handle change variant
  const handleChangeVariantMinStock = (e, idx) => {
    let variantMinStock = [...productMinimumSettings];
    variantMinStock[idx].stock_alert_minimum_qty = e.target.value
      ? parseInt(e.target.value)
      : "";

    setProductMinimumSettings(variantMinStock);
  };

  // Handle submit data
  const handleSubmit = async () => {
    try {
      let body;
      if (selectedSetting === "PRODUCT") {
        body = {
          stock_alert_type: selectedSetting,
          variant_details: productMinimumSettings,
        };
      } else {
        body = {
          stock_alert_type: selectedSetting,
        };
      }

      await axiosInstance.patch(
        `/products/${productData.id}/stock-alert`,
        body
      );

      await getProductData();

      // Send notification
      enqueueSnackbar("Stock alert updated successfully", {
        action,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      // Close modal
      handleClose();
    } catch (error) {
      enqueueSnackbar("Unable update stock alert", {
        action,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    }
  };

  useEffect(() => {
    if (productData?.stock_alert_type) {
      setSelectedSetting(productData?.stock_alert_type);
    }

    if (productData?.variant_details?.length) {
      const variantData = productData.variant_details.map((item) => {
        return {
          _id: item._id,
          stock_alert_minimum_qty: item.stock_alert_minimum_qty,
        };
      });

      setProductMinimumSettings(variantData);
    }
  }, [productData?.variant_details?.length]); //eslint-disable-line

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
              <p className={classes.modalTitle}>Edit Stock Alert</p>
              <p className={classes.modalSubtitle}>
                You can get notify if there is some product that Low on stock
              </p>
            </Grid>
            <Grid className={classes.content} item md={12} xs={12}>
              <section className={classes.radioContainer}>
                <div
                  className={`${classes.radioItem} ${
                    selectedSetting === "SHOP" ? classes.radioItem__active : ""
                  }`}
                  onClick={() => handleChangeSetting("SHOP")}
                >
                  <Radio
                    checked={selectedSetting === "SHOP"}
                    onChange={() => handleChangeSetting("SHOP")}
                    value="SHOP"
                    sx={{
                      color: "#7E54F1",
                      "&.Mui-checked": {
                        color: "#7E54F1",
                      },
                    }}
                  />
                  <div className={classes.icon}>
                    <StoreIcon />
                  </div>
                  <div>
                    <p className={classes.radioTitle}>By Store Setting</p>
                    <p className={classes.radioDescription}>
                      Stock Alert will follow the Store Stock Alert Setting that
                      has been settling up
                    </p>
                  </div>
                </div>
                <div
                  className={`${classes.radioItem} ${
                    selectedSetting === "PRODUCT"
                      ? classes.radioItem__active
                      : ""
                  }`}
                  onClick={() => handleChangeSetting("PRODUCT")}
                >
                  <Radio
                    checked={selectedSetting === "PRODUCT"}
                    onChange={() => handleChangeSetting("PRODUCT")}
                    value="PRODUCT"
                    sx={{
                      color: "#7E54F1",
                      "&.Mui-checked": {
                        color: "#7E54F1",
                      },
                    }}
                  />
                  <div className={classes.icon}>
                    <GearIcon />
                  </div>
                  <div>
                    <p className={classes.radioTitle}>Custom</p>
                    <p className={classes.radioDescription}>
                      You can custom your Stock Alert for the Product / Product
                      Variant
                    </p>
                  </div>
                </div>
              </section>
              {selectedSetting === "SHOP" && (
                <section className={classes.setStock}>
                  <h5>YOUR STORE SETTINGS</h5>
                  <InputTextField
                    disabled
                    value={shopData?.shopData?.stock_alert_minimum_qty}
                  />
                </section>
              )}
              {selectedSetting === "PRODUCT" && (
                <section className={classes.setCustomStock}>
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: "50%" }}>Product Name</th>
                        <th style={{ width: "10%" }}></th>
                        <th style={{ width: "40%" }}>Stock Reminder</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productData?.variant_details?.map((item, index) => (
                        <tr key={index}>
                          <td>{item.title}</td>
                          <td></td>
                          <td>
                            <div className={classes.inputContainer}>
                              <TextField
                                type="number"
                                value={
                                  productMinimumSettings[index]
                                    ?.stock_alert_minimum_qty
                                }
                                onChange={(e) =>
                                  handleChangeVariantMinStock(e, index)
                                }
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              )}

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
                <Button
                  onClick={() => {
                    setSelectedSetting(productData?.stock_alert_type);
                    handleClose();
                  }}
                  className={classes.btnCancel}
                >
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

export default ModalStockAlertProduct;
