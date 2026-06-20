// MUI
import { Backdrop, Box, Fade, Modal } from "@mui/material";

// Components
import PrimaryButton from "../../../../../components/buttons/PrimaryButton";
import SecondaryButton from "../../../../../components/buttons/SecondaryButton/SecondaryButton";

// Assets
import NinjavanLogo from "../../../../../assets/images/ninja-van-logo.svg";

// Styles
import classes from "./ModalSendReplacement.module.scss";

/**
 * @param {{
 * openModal: boolean
 * isLoading: boolean
 * handleCloseModal: () => void
 * callback: () => void
 * }} props
 * @returns {JSX.Element}
 */
const ModalSendReplacement = ({
  openModal,
  isLoading,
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
            <p className={classes.modalTitle}>Send Replacement Item</p>
          </section>
          <section className={classes.modalContent}>
            <table>
              <thead>
                <tr>
                  <th>Delivery Services</th>
                  <th>Shipment Method</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div className={classes.ninjavan}>
                      <img src={NinjavanLogo} alt="delivery service" />
                      <p>NinjaVan</p>
                    </div>
                  </td>
                  <td>Drop Off Point</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section className={classes.btnGroup}>
            <SecondaryButton fullWidth onClick={handleCloseModal}>
              Cancel
            </SecondaryButton>
            <PrimaryButton
              onClick={callback}
              loading={isLoading}
              variant="contained"
              fullWidth
            >
              Confirm
            </PrimaryButton>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalSendReplacement;
