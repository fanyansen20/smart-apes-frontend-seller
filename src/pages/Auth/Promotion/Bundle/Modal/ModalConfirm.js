import { Backdrop, Modal, Fade, Box, Button } from "@mui/material";
import classes from "./ModalConfirm.module.scss";

const ModalConfirm = ({
  openModalConfirm,
  handleCloseModalConfirm,
  type, // CANCEL || CONFIRM
  actionConfirm,
}) => {
  const handleCancel = () => {
    handleCloseModalConfirm();
  };

  const getModalTitle = () => {
    switch (type) {
      case "CANCEL":
        return "Cancel Bundle";
      case "CONFIRM":
        return "Save and Submit?";
      default:
        return "";
    }
  };

  const getModalSubtitle = () => {
    switch (type) {
      case "CANCEL":
        return "Are you sure want to cancel the bundle?";
      case "CONFIRM":
        return "Are you sure want to Save and Submit the Bundle?";
      default:
        return "";
    }
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalConfirm}
      onClose={handleCloseModalConfirm}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalConfirm}>
        <Box>
          <p className={classes.modalTitle}>{getModalTitle()}</p>
          <p className={classes.modalSubtitle}>{getModalSubtitle()}</p>
          <div className={classes.btnGroup}>
            <Button
              onClick={handleCancel}
              className={classes.btnCancel}
              fullWidth
            >
              Cancel
            </Button>
            <Button
              onClick={actionConfirm}
              className={classes.btnConfirm}
              fullWidth
            >
              Confirm
            </Button>
          </div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalConfirm;
