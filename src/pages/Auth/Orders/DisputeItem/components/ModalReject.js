// React
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { array, object, string } from "yup";
import useNotification from "../../../../../hooks/useNotification";
import { getDisputeOrders } from "../../../../../store/disputeOrders/disputeOrderSlice";

// MUI
import CloseIcon from "@mui/icons-material/Close";
import { Backdrop, Box, Fade, IconButton, Modal } from "@mui/material";

// Styles
import classes from "./ModalReject.module.scss";

// Components
import SelectSearch from "../../../../../components/SelectSearch/SelectSearch";
import PrimaryButton from "../../../../../components/buttons/PrimaryButton";
import OrderWarning from "../../../../../components/orders/OrderWarning/OrderWarning";
import InputTextField from "../../../Settings/components/Form/InputTextField/InputTextField";
import FileUpload from "./FileUpload";

/**
 * @param {{
 * openModal: boolean
 * title: string
 * rejectReasons: Array.<Object>
 * disputeOrder: Object
 * queryStatus: string
 * querySubstatus: string
 * handleCloseModal: () => void
 * callback: () => void
 * }} props
 * @returns {JSX.Element}
 */
const ModalReject = ({
  openModal,
  title,
  rejectReasons,
  disputeOrder,
  queryStatus,
  querySubstatus,
  handleCloseModal,
  callback,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const [_, sendNotification] = useNotification();

  const rejectValidationSchema = object({
    reason: object().nullable().required("Please select your reason"),
    description: string().min(10).required("Please explain your reason"),
    videoProof: array()
      .nullable()
      .test(
        "photo-proof-exist",
        "Please insert photo/video proof",
        (value, context) => {
          return Boolean(value || context?.parent?.photoProof);
        }
      ),
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
    clearErrors,
  } = useForm({
    mode: "all",
    resolver: yupResolver(rejectValidationSchema),
  });

  const onSubmit = async (payload) => {
    try {
      setIsLoading(true);
      await callback({ disputedOrderId: disputeOrder?.id, payload });

      sendNotification({
        msg: "Disputed order updated successfully",
        variant: "success",
      });

      dispatch(
        getDisputeOrders({
          status: querySubstatus || queryStatus,
          limit: 10,
          page: 0,
        })
      );

      handleCloseModal();
    } catch (error) {
      sendNotification({
        msg: error?.response?.message || "Unable to update disputed order",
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
            <p className={classes.modalTitle}>{title}</p>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section>
            <OrderWarning
              content={
                <p>
                  Please provide your rejection reason, and please upload any
                  images and video to justify the rejection!
                </p>
              }
              type="error"
              length={12}
            />
            <div className={classes.inputForm}>
              <label>What is the reason of rejection?</label>
              <Controller
                name="reason"
                control={control}
                render={({ field: { onChange } }) => (
                  <SelectSearch
                    options={rejectReasons}
                    setSelected={onChange}
                    placeholder="Select the reject reason"
                  />
                )}
              />
              <p className={classes.errorText}>{errors?.reason?.message}</p>
            </div>
            <div className={classes.inputForm}>
              <label>Tell us your reason why</label>
              <Controller
                name="description"
                control={control}
                render={({ field: { value, ref, onChange } }) => (
                  <div className={classes.textArea}>
                    <InputTextField
                      value={value || ""}
                      inputRef={ref}
                      handleChange={onChange}
                      fullWidth
                      multiline
                      maxRows={3}
                      placeholder="Write the reason"
                      error={Boolean(errors?.fullAddress)}
                      helperText={errors?.description?.message}
                      inputProps={{
                        style: {
                          minHeight: "6.3rem",
                        },
                      }}
                    />
                  </div>
                )}
              />
            </div>
            <div className={classes.inputForm}>
              <label>Photo/Video Proof</label>
              <div className={classes.filesContainer}>
                <Controller
                  name="videoProof"
                  control={control}
                  render={({ field: { onChange } }) => (
                    <FileUpload
                      type="video"
                      maxFileSize={10485760}
                      onChange={(e) => {
                        onChange(e);
                        clearErrors();
                      }}
                    />
                  )}
                />
                <Controller
                  name="photoProof"
                  control={control}
                  render={({ field: { onChange } }) => (
                    <FileUpload
                      type="photo"
                      maxFileSize={2097152}
                      onChange={(e) => {
                        onChange(e);
                        clearErrors();
                      }}
                    />
                  )}
                />
                <p className={classes.errorText}>
                  {errors?.videoProof?.message || errors?.photoProof?.message}
                </p>
              </div>
            </div>
          </section>
          <section className={classes.btnGroup}>
            <PrimaryButton
              onClick={handleSubmit(onSubmit)}
              fullWidth
              variant="contained"
              loading={isLoading}
            >
              Submit
            </PrimaryButton>
            <PrimaryButton fullWidth onClick={handleCloseModal}>
              Cancel
            </PrimaryButton>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalReject;
