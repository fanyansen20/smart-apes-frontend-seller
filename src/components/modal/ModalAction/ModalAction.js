// MUI
import { Backdrop, Box, Fade, Modal } from "@mui/material";

// Components
import PrimaryButton from "../../buttons/PrimaryButton";
import SecondaryButton from "../../buttons/SecondaryButton/SecondaryButton";

// Styles
import classes from "./ModalAction.module.scss";

/**
 * @param {{
 * openModal: boolean
 * isLoading: boolean
 * title: string
 * content: string
 * handleCloseModal: () => void
 * callback: () => void
 * }} props
 * @returns {JSX.Element}
 */
const ModalReturnAddress = ({
  openModal,
  isLoading,
  title,
  content,
  handleCloseModal,
  callback,
}) => {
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
          </section>
          <section className={classes.modalContent}>
            <p>{content}</p>
          </section>
          <section className={classes.btnGroup}>
            <SecondaryButton onClick={handleCloseModal}>Cancel</SecondaryButton>
            <PrimaryButton
              onClick={callback}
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
