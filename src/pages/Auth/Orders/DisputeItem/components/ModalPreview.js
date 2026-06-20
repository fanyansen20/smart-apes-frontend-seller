// MUI
import CloseIcon from "@mui/icons-material/Close";
import { Backdrop, Box, Fade, IconButton, Modal } from "@mui/material";

// Styles
import classes from "./ModalPreview.module.scss";

const ModalPreview = ({
  openModal,
  handleCloseModal,
  previewFile,
  handleOpenModalOrderHistory,
}) => {
  const closeModal = () => {
    handleCloseModal();
    handleOpenModalOrderHistory();
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModal}
      onClose={closeModal}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModal}>
        <Box>
          <section className={classes.modalHeader}>
            <p className={classes.modalTitle}>Preview</p>
            <IconButton onClick={closeModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section className={classes.preview}>
            {previewFile?.type === "image" && <img src={previewFile?.url} />}
            {previewFile?.type === "video" && (
              <video
                controls="controls"
                preload="metadata"
                src={previewFile?.url}
              />
            )}
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalPreview;
