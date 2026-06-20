// React
import { useState, useCallback } from "react";
import { axiosInstance } from "../../../../config/api";
import { useDispatch } from "react-redux";
import { setShopData } from "../../../../store/auth/authSlice";

// MUI & Styles
import { Modal, Box, Fade, Backdrop, Button } from "@mui/material";
import classes from "./AddProductType.module.scss";
import { useSnackbar } from "notistack";

// Components
import BlueCheckBox from "../../../checkbox/BlueCheckBox/BlueCheckBox";

const AddProductType = (props) => {
  const { open, handleClose, orderCards } = props;
  const initChecked = orderCards
    .map((item) => item.active && item.url)
    .filter((item) => !!item);
  const [checked, setChecked] = useState([...initChecked]);
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  //redux
  // const oldShopData = useSelector((store) => store.auth);
  const dispatch = useDispatch();

  // Snackbar action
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

  // Handle change checkbox
  const checkHandler = (item) => {
    if (checked.includes(item)) {
      setChecked(checked.filter((list) => list !== item));
    } else {
      setChecked([...checked, item]);
    }
  };

  //Handle submit add product type
  const handleSubmitType = async () => {
    try {
      let data = {};

      // Map selected product type
      checked.forEach((element) => {
        data[`is_selling_${element}`] = true;
      });

      // Get shop data
      const shopDataLocal = JSON.parse(localStorage?.shopData || {});

      await axiosInstance.patch(`/shops/${shopDataLocal.id}`, data);

      // Get new shop data
      const shop = await axiosInstance.get(`/shops/${shopDataLocal.id}`);

      dispatch(setShopData(shop.data));

      // Send notification
      enqueueSnackbar("Product type added successfully", {
        action,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      //eslint-disable-next-line
      const timeOutId = setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      // Send notification
      enqueueSnackbar("Unable to add product type. Please try again later", {
        action,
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
          <p className={classes.modalTitle}>Add New Product Type</p>
          {props.orderCards.map(
            (item, index) =>
              !item.active && (
                <div
                  key={index}
                  className={
                    checked.includes(item.url)
                      ? `${classes.select}`
                      : `${classes.select} ${classes.Unselected}`
                  }
                  onClick={() => checkHandler(item.url)}
                >
                  <BlueCheckBox
                    onChange={() => checkHandler(item.url)}
                    checked={checked.includes(item.url)}
                  />
                  <div className={classes.details}>
                    <p className={classes.title}>{item.label}</p>
                    <p className={classes.subtitle}>{item.desc}</p>
                  </div>
                </div>
              )
          )}
          <p className={classes.subheading}>
            Terms and Conditions for Adding New Product Type
          </p>
          <p className={classes.disclaimer}>
            For Add New Product, you already automatically agree with our Terms
            and Conditions including the tax for your new order. The products
            that break and violated the rules will get a penalty. Users are
            advised to read carefully because it can have an impact on the
            rights and obligations of users legally.
          </p>
          <p className={classes.linkDetail}>Read full details here</p>
          <div className={classes.btnGroup}>
            <Button
              onClick={handleClose}
              className={classes.btnCancel}
              variant="outlined"
            >
              <p>Cancel</p>
            </Button>
            <Button
              onClick={handleSubmitType}
              className={classes.btnConfirm}
              variant="outlined"
            >
              <p>Confirm</p>
            </Button>
          </div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default AddProductType;
