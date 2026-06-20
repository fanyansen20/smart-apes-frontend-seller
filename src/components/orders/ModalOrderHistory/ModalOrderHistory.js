// MUI
import { Modal, Backdrop, Fade, Box, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

// Styles
import classes from "./ModalOrderHistory.module.scss";

const ModalOrderHistory = ({
  openModalOrderHistory,
  handleCloseModalOrderHistory,
}) => {
  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalOrderHistory}
      onClose={handleCloseModalOrderHistory}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalOrderHistory}>
        <Box>
          <div className={classes.modalHeader}>
            <p className={classes.modalTitle}>Order History</p>
            <IconButton onClick={handleCloseModalOrderHistory}>
              <CloseIcon />
            </IconButton>
          </div>
          <div>Content</div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalOrderHistory;
