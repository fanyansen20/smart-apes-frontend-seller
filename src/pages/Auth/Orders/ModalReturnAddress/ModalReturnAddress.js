// React
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import useNotification from "../../../../hooks/useNotification";
import usePageUrlQuery from "../../../../hooks/usePageUrlQuery";

// Helper
import { postReturnRefund } from "../../../../api/dispute-orders/postReturnRefund";
import { filterNumberOnly } from "../../../../helper/filterNumberOnly";
import { getDisputeOrders } from "../../../../store/disputeOrders/disputeOrderSlice";

// MUI
import { Backdrop, Box, Fade, Grid, Modal } from "@mui/material";

// Components
import PrimaryButton from "../../../../components/buttons/PrimaryButton";
import SecondaryButton from "../../../../components/buttons/SecondaryButton/SecondaryButton";
import PrimaryRadio from "../../../../components/radio/PrimaryRadio/PrimaryRadio";
import InputTextField from "../../Settings/components/Form/InputTextField/InputTextField";

// Styles
import classes from "./ModalReturnAddress.module.scss";

// Constant
import { userAddressSchema } from "../../../../components/orders/ModalStartDelivery/addressValidation";
import { ADDRESS_TYPE } from "../constant/disputeItemConstant";

/**
 * @param {{
 * openModal: boolean
 * handleCloseModal: () => void
 * disputeOrder: Object
 * }} props
 * @returns
 */
const ModalReturnAddress = ({ openModal, handleCloseModal, disputeOrder }) => {
  const dispatch = useDispatch();
  const { shopAddress } = useSelector((store) => store?.auth);
  const [_, sendNotification] = useNotification();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAddressType, setSelectedAddressType] = useState(
    ADDRESS_TYPE.DEFAULT
  );

  const urlQuery = usePageUrlQuery();
  const queryStatus = urlQuery.get("status");
  const querySubstatus = urlQuery.get("sub-status");

  const {
    control,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(userAddressSchema),
  });

  const handleConfirm = async () => {
    try {
      setIsLoading(true);

      const payload = {
        actionBy: "SELLER",
      };

      if (selectedAddressType === ADDRESS_TYPE.CUSTOM) {
        await handleSubmit((data) => {
          payload.customReturnShipment = {
            postalCode: data?.zipCode,
            streetAddress: data?.fullAddress,
            consigneeName: data?.contactPerson,
            consigneePhoneNumber: data?.phoneNumber,
          };
        })();
      }

      const isFormError = Object.keys(errors).length > 0;
      const isFormIncomplete = Object.values(watch()).includes(undefined);

      if (
        selectedAddressType === ADDRESS_TYPE.CUSTOM &&
        (isFormError || isFormIncomplete)
      ) {
        sendNotification({
          msg: "Please complete address",
          variant: "error",
        });
      } else {
        await postReturnRefund(disputeOrder?.id, payload);
        dispatch(
          getDisputeOrders({
            status: querySubstatus || queryStatus,
            limit: 10,
            page: 0,
          })
        );

        handleCloseModal();
        sendNotification({
          msg: "Success accept return and refund",
          variant: "success",
        });
      }
    } catch (error) {
      sendNotification({
        msg: error.response.data.message
          ? error.response.data.message
          : "Failed to update order status",
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeAddressType = (addressValue) => {
    setSelectedAddressType(addressValue);
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModal}
      onClose={handleCloseModal}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModal}>
        <Box>
          <section className={classes.modalHeader}>
            <p className={classes.modalTitle}>Choose Return Address</p>
            <p className={classes.modalSubtitle}>
              You need to choose the return address first
            </p>
          </section>
          <section className={classes.modalContent}>
            <div
              className={classes.addressSelection}
              onClick={() => handleChangeAddressType(ADDRESS_TYPE.DEFAULT)}
            >
              <PrimaryRadio
                checked={selectedAddressType === ADDRESS_TYPE.DEFAULT}
                value={ADDRESS_TYPE.DEFAULT}
                onChange={(e) => handleChangeAddressType(e.target.value)}
              />
              <div>
                <h3>Default Address</h3>
                <h5>System automatically choose store default address</h5>
              </div>
            </div>
            {selectedAddressType === ADDRESS_TYPE.DEFAULT && (
              <div className={classes.addressContent}>
                <h5>Default Address</h5>
                <h3>
                  {shopAddress?.address_detail}. {shopAddress?.Country?.name}.
                  <br />
                  {shopAddress?.postal_code}
                </h3>
              </div>
            )}

            <div
              className={classes.addressSelection}
              onClick={() => handleChangeAddressType(ADDRESS_TYPE.CUSTOM)}
            >
              <PrimaryRadio
                checked={selectedAddressType === ADDRESS_TYPE.CUSTOM}
                value={ADDRESS_TYPE.CUSTOM}
                onChange={(e) => handleChangeAddressType(e.target.value)}
              />
              <div>
                <h3>Custom Address</h3>
                <h5>You need to manual fill the custom address</h5>
              </div>
            </div>
            {selectedAddressType === ADDRESS_TYPE.CUSTOM && (
              <div className={classes.addressContent}>
                <Grid container rowSpacing={1} columnSpacing={2}>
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
              </div>
            )}
          </section>
          <section className={classes.btnGroup}>
            <SecondaryButton fullWidth onClick={handleCloseModal}>
              Cancel
            </SecondaryButton>
            <PrimaryButton
              fullWidth
              onClick={handleConfirm}
              loading={isLoading}
              variant="contained"
            >
              Confirm
            </PrimaryButton>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalReturnAddress;
