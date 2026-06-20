// React
import { useState, useEffect, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { axiosInstance } from "../../../config/api";
import { useSnackbar } from "notistack";

// MUI
import { Modal, Backdrop, Fade, Box, Button, Tooltip } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";

// Styles
import classes from "./ModalCompleteOrder.module.scss";

// Assets
import { ReactComponent as UploadIcon } from "../../../assets/icons/mass-upload-icon.svg";

// Components
import TextArea from "../../TextArea";

// Constant
const maxImageSize = 2097152; // Size in bytes

const ModalCompleteOrder = (props) => {
  const { openModalComplete, handleCloseModalComplete, orderId, getOrders } =
    props;
  const [description, setDescription] = useState("");
  const [statusPhoto, setStatusPhoto] = useState();
  const [statusPhotoPreview, setStatusPhotoPreview] = useState("");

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

  // Set Photo Preview
  useEffect(() => {
    // create the preview
    let objectUrl;
    if (statusPhoto) {
      objectUrl = URL.createObjectURL(statusPhoto[0]);
      setStatusPhotoPreview(objectUrl);
    }

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [statusPhoto]);

  // Dropzone config
  const handleSetPhoto = async (photoFile) => {
    if (photoFile.length === 0) {
      enqueueSnackbar("Please upload valid image file", {
        actionSnackBar,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    } else {
      if (photoFile[0].size > maxImageSize) {
        enqueueSnackbar(
          `File size exceeds limit (${maxImageSize / (1024 * 1024)} MB)`,
          {
            actionSnackBar,
            variant: "error",
            anchorOrigin: {
              vertical: "top",
              horizontal: "right",
            },
          }
        );
      } else {
        setStatusPhoto(photoFile);
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleSetPhoto,
    multiple: false,
    accept: {
      "image/*": [".jpeg", ".png"],
    },
  });

  // Handle change description
  const handleChangeDescription = (e) => {
    setDescription(e.target.value);
  };

  // Handle submit
  const handleSubmit = async () => {
    try {
      // Set payload
      const payload = new FormData();
      payload.set("delivered_image", statusPhoto[0], statusPhoto[0].name);
      payload.set("description", description ?? "");

      // Set formdata axios config
      const config = {
        headers: {
          "Content-type": "multipart/form-data",
        },
      };

      await axiosInstance.post(
        `/shop-orders/${orderId}/delivered`,
        payload,
        config
      );

      enqueueSnackbar("Order completed successfully", {
        actionSnackBar,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      await getOrders();
      handleCloseModalComplete();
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
      open={openModalComplete}
      onClose={handleCloseModalComplete}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalComplete}>
        <Box>
          <p className={classes.modalTitle}>Update Order Status</p>
          <section>
            <div className={classes.label}>
              <p>*Photo Proof</p>
              <Tooltip
                placement="right"
                title="You need to attach the Photo Proof of the order’s latest update "
              >
                <InfoIcon fontSize="small" />
              </Tooltip>
            </div>
            <div {...getRootProps()} className={classes.upload}>
              {statusPhotoPreview ? (
                <div className={classes.photo}>
                  <img src={statusPhotoPreview} alt="order status" />
                </div>
              ) : (
                <>
                  <Button>
                    <UploadIcon />
                    <input
                      {...getInputProps()}
                      hidden
                      accept=".png, .jpg, .jpeg"
                      type="file"
                    />
                  </Button>
                  {isDragActive ? (
                    <p>Drop your photo here...</p>
                  ) : (
                    <p>
                      Choose the .jpg , .png file for photo proof to update your
                      order
                    </p>
                  )}
                </>
              )}
            </div>
          </section>
          <section>
            <div className={classes.label}>
              <p>Description (optional)</p>
              <Tooltip
                placement="right"
                title="It’s better to have a Description to make sure buyer not missing the update of the order"
              >
                <InfoIcon fontSize="small" />
              </Tooltip>
            </div>
            <div>
              <TextArea
                height={35}
                placeholder="Input your description here"
                onChange={handleChangeDescription}
                value={description}
              />
            </div>
          </section>
          <div className={classes.btnGroup}>
            <Button
              onClick={handleCloseModalComplete}
              className={classes.btnCancel}
              variant="outlined"
            >
              <p>Cancel</p>
            </Button>
            <Button
              onClick={handleSubmit}
              className={classes.btnConfirm}
              variant="outlined"
              disabled={!statusPhoto}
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

export default ModalCompleteOrder;
