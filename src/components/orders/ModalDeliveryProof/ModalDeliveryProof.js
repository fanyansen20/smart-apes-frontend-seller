// MUI
import { Modal, Backdrop, Fade, Box, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

// Styles
import classes from "./ModalDeliveryProof.module.scss";

const ModalDeliveryProof = ({
  openModalProof,
  handleCloseModalProof,
  deliveryData,
  handleOpenModalOrderDetails,
}) => {
  const closeModalProof = () => {
    handleCloseModalProof();
    handleOpenModalOrderDetails();
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalProof}
      onClose={closeModalProof}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalProof}>
        <Box>
          <div className={classes.modalHeader}>
            <p className={classes.modalTitle}>Delivery Proof</p>
            <IconButton onClick={closeModalProof}>
              <CloseIcon />
            </IconButton>
          </div>
          <div>
            {deliveryData?.delivered_image ? (
              <div className={classes.deliveryImg}>
                <img src={deliveryData?.delivered_image} alt="delivery proof" />
                <p>{deliveryData?.delivered_description}</p>
              </div>
            ) : (
              <h5 style={{ textAlign: "center", marginTop: "1em" }}>
                Delivery Proof is not available
              </h5>
            )}
          </div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalDeliveryProof;
