// React
import { yupResolver } from "@hookform/resolvers/yup";
import { useCallback, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { axiosInstance } from "../../../config/api";
import { filterNumberOnly } from "../../../helper/filterNumberOnly";
import useNotification from "../../../hooks/useNotification";
import { userAddressSchema } from "./addressValidation";

// Styles
import {
  Backdrop,
  Box,
  CircularProgress,
  Fade,
  FormControlLabel,
  Grid,
  Modal,
  Radio,
  RadioGroup,
  Typography,
} from "@mui/material";
import classes from "./ModalStartDelivery.module.scss";

// Components
import PrimaryButton from "../../../components/buttons/PrimaryButton";
import SecondaryButton from "../../../components/buttons/SecondaryButton/SecondaryButton";
import BlueCheckBox from "../../../components/checkbox/BlueCheckBox/BlueCheckBox";
import InputTextField from "../../../pages/Auth/Settings/components/Form/InputTextField/InputTextField";
import OrderWarning from "../OrderWarning/OrderWarning";

// Constant
import {
  ADDRESS_RADIO_OPTIONS,
  DEFAULT_COUNTRY,
} from "../constant/orderItemConstant";

const ModalStartDelivery = ({
  openModalStartDelivery,
  handleCloseModalStartDelivery,
  orderId,
  getOrders,
  subOrders,
}) => {
  const [isNeedPickup, setIsNeedPickup] = useState(true);
  const [addressSelection, setAddressSelection] = useState("default");
  const [_msg, sendNotification] = useNotification();
  const [isLoading, setIsLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    mode: "all",
    resolver: yupResolver(userAddressSchema),
  });

  const handleChangeAddressSelection = (e) => {
    setAddressSelection(e.target.value);
  };

  const isDropoffAvailable = useCallback(() => {
    const isAnyOtherSmallPackage = subOrders.find(
      (subOrder) =>
        subOrder.delivery_order?.delivery_type?.delivery_service
          ?.delivery_service_price?.name !== "small"
    );

    if (isAnyOtherSmallPackage) return false;

    return true;
  }, [subOrders]);

  const handleProceedDelivery = async () => {
    try {
      setIsLoading(true);
      let payload = {
        is_pickup: isNeedPickup,
      };

      if (addressSelection === "custom") {
        await handleSubmit((addressData) => {
          payload = {
            ...payload,
            address_type: addressSelection,
            address: {
              contact_person_name: addressData?.contactPerson ?? "",
              contact_person_phone:
                DEFAULT_COUNTRY.phonePrefix + addressData?.phoneNumber,
              country_name: DEFAULT_COUNTRY.code,
              address_line: addressData?.fullAddress,
              zip_code: addressData?.zipCode,
            },
          };
        })();
      } else {
        payload.address_type = "default";
      }

      const isFormError = Object.keys(errors).length > 0;
      const isFormIncomplete = Object.values(watch()).includes(undefined);

      if (addressSelection === "custom" && (isFormError || isFormIncomplete)) {
        throw new Error("Please complete address");
      } else {
        await axiosInstance.post(`/shop-orders/${orderId}/deliver`, payload);
        await getOrders();

        sendNotification({
          msg: "Order status successfully updated",
          variant: "success",
        });
      }
    } catch (error) {
      sendNotification({
        msg: error?.response?.data?.message
          ? error?.response?.data?.message
          : "Failed to update order status",
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalStartDelivery}
      onClose={handleCloseModalStartDelivery}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalStartDelivery}>
        <Box>
          <section className={classes.modalHeader}>
            <p className={classes.modalTitle}>Choose Pickup Settings</p>
          </section>
          <section className={classes.modalContent}>
            <div
              onClick={() => setIsNeedPickup(true)}
              className={
                isNeedPickup ? classes.selection__active : classes.selection
              }
            >
              <BlueCheckBox readOnly checked={isNeedPickup} />
              <div>
                <h3>Courier Pickup</h3>
                <h5>
                  There will be an Extra Fee for this Pickup ($5.00).{" "}
                  <span className={classes.learnMore}>Learn More</span>
                </h5>
              </div>
            </div>
            {isNeedPickup && (
              <div className={classes.addressSelection}>
                <RadioGroup
                  value={addressSelection}
                  onChange={handleChangeAddressSelection}
                >
                  {ADDRESS_RADIO_OPTIONS.map((item, index) => (
                    <FormControlLabel
                      key={index}
                      value={item.query}
                      control={
                        <Radio
                          sx={{
                            "&.Mui-checked": {
                              color: "#7E54F1",
                            },
                          }}
                        />
                      }
                      label={<Typography variant="h3">{item.label}</Typography>}
                    />
                  ))}
                </RadioGroup>
                {addressSelection === "custom" && (
                  <Grid
                    container
                    rowSpacing={1}
                    columnSpacing={2}
                    className={classes.addressForm}
                  >
                    <Grid item xs={12}>
                      <OrderWarning
                        content={
                          <p>Please use new AWB for this custom address</p>
                        }
                        type="info"
                        length={12}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <p className={classes.label}>Country</p>
                      <InputTextField disabled value={"Singapore"} fullWidth />
                    </Grid>
                    <Grid item xs={6}>
                      <p className={classes.label}>*Contact Person</p>
                      <Controller
                        name="contactPerson"
                        control={control}
                        render={({ field: { onChange, value, ref } }) => (
                          <InputTextField
                            value={value || ""}
                            inputRef={ref}
                            handleChange={onChange}
                            fullWidth
                            placeholder="Contact Person"
                            error={Boolean(errors?.contactPerson)}
                            helperText={errors?.contactPerson?.message}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <p className={classes.label}>*Phone Number</p>
                      <Controller
                        name="phoneNumber"
                        control={control}
                        render={({ field: { onChange, value, ref } }) => (
                          <InputTextField
                            value={value || ""}
                            inputRef={ref}
                            handleChange={(e) => filterNumberOnly(e, onChange)}
                            fullWidth
                            placeholder="Phone Number"
                            startContent="+65"
                            error={Boolean(errors?.phoneNumber)}
                            helperText={errors?.phoneNumber?.message}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <p className={classes.label}>*ZIP Code</p>
                      <Controller
                        name="zipCode"
                        control={control}
                        render={({ field: { onChange, value, ref } }) => (
                          <InputTextField
                            value={value || ""}
                            id="zipCode"
                            inputRef={ref}
                            handleChange={(e) => filterNumberOnly(e, onChange)}
                            fullWidth
                            placeholder="Insert ZIP Code"
                            error={Boolean(errors?.zipCode)}
                            helperText={errors?.zipCode?.message}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <p className={classes.label}>*Full Address</p>
                      <Controller
                        name="fullAddress"
                        control={control}
                        render={({ field: { onChange, value, ref } }) => (
                          <div className={classes.textArea}>
                            <InputTextField
                              value={value || ""}
                              inputRef={ref}
                              handleChange={onChange}
                              fullWidth
                              multiline
                              maxRows={3}
                              placeholder="Insert your address here"
                              error={Boolean(errors?.fullAddress)}
                              helperText={errors?.fullAddress?.message}
                            />
                          </div>
                        )}
                      />
                    </Grid>
                  </Grid>
                )}
              </div>
            )}

            <div
              onClick={() =>
                isDropoffAvailable() ? setIsNeedPickup(false) : null
              }
              className={
                isNeedPickup
                  ? isDropoffAvailable()
                    ? classes.selection
                    : classes.selection__disabled
                  : classes.selection__active
              }
            >
              <Grid container>
                <Grid item xs={12}>
                  {!isDropoffAvailable() && (
                    <OrderWarning
                      content={
                        <p>This package weight is too big for Drop Off</p>
                      }
                      type="error"
                      length={12}
                    />
                  )}
                </Grid>
                <Grid className={classes.selectionItem} item xs={12}>
                  <BlueCheckBox
                    readOnly
                    checked={!isNeedPickup}
                    disabled={!isDropoffAvailable()}
                  />
                  <div>
                    <h3>Drop Off</h3>
                    <h5>
                      You need to handover the package to the nearest counter
                    </h5>
                  </div>
                </Grid>
              </Grid>
            </div>
            {/* <div>
              <h4>Terms and Conditions for Pickup Settings</h4>
              <h5>
                Customers who choose to use our pickup option will be charged an
                extra fee. The amount of the fee will vary based on the location
                of the pickup point and the distance from our store or
                warehouse. The fee will be communicated to the customer at the
                time of purchase. If a customer decides to cancel their order
                after paying the pickup fee, they will receive a refund for the
                purchase price, but not for the pickup fee. We reserve the right
                to modify the pickup fee at any time without prior notice. If a
                customer arrives at the pickup point later than the agreed-upon
                time, they may be charged a late fee. Customers are responsible
                for loading their items into their vehicle at the pickup point.
                We are not responsible for any damage or loss that occurs during
                the loading or transport of items.
              </h5>
            </div> */}
            <div className={classes.btnGroup}>
              <Grid container spacing={3}>
                <Grid item md={6} xs={6}>
                  <SecondaryButton
                    fullWidth
                    onClick={handleCloseModalStartDelivery}
                  >
                    Cancel
                  </SecondaryButton>
                </Grid>
                <Grid item md={6} xs={6}>
                  <PrimaryButton
                    onClick={handleProceedDelivery}
                    fullWidth
                    variant="contained"
                    size="small"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <CircularProgress color="inherit" size={20} />
                    ) : (
                      "Confirm"
                    )}
                  </PrimaryButton>
                </Grid>
              </Grid>
            </div>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalStartDelivery;
