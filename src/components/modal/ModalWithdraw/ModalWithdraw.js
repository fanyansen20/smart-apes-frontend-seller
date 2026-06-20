// React
import { useState } from "react";

// MUI & Styles
import { Modal, Box, Fade, Backdrop, Button, Grid } from "@mui/material";
import classes from "./ModalWithdraw.module.scss";

// Components
import BankInputForm from "./components/BankInputForm";
import BankSelectionForm from "./components/BankSelectionForm";

// Assets
import { ReactComponent as BankIllustration } from "../../../assets/images/bank.svg";
import { ReactComponent as CreditCardIllustration } from "../../../assets/images/credit-card.svg";

const buttonSelection = [
  { icon: <BankIllustration />, title: "Add New Bank" },
  { icon: <CreditCardIllustration />, title: "My Bank Account" },
];

const ModalWithdraw = ({
  mode = "DOUBLE",
  openModalWithdraw,
  handleCloseModalWithdraw,
  handleOpenModalConfirmWithdraw,
}) => {
  const [activeForm, setActiveForm] = useState(0);

  /**
   * Change forms between input bank and bank selection
   * input bank form === 0
   * bank selection form === 1
   */
  const handleChangeForms = (idx) => {
    setActiveForm(idx);
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalWithdraw}
      onClose={handleCloseModalWithdraw}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalWithdraw}>
        <Box>
          <p className={classes.modalTitle}>Withdraw Balance</p>
          {mode === "DOUBLE" && (
            <section className={classes.bankSelection}>
              <Grid container spacing={3}>
                {buttonSelection.map((buttonItem, index) => (
                  <Grid key={index} item md={6} xs={6}>
                    <Button
                      onClick={() => handleChangeForms(index)}
                      className={
                        activeForm === index
                          ? classes.button__active
                          : undefined
                      }
                      fullWidth
                    >
                      <div>
                        {buttonItem.icon}
                        <p>{buttonItem.title}</p>
                      </div>
                    </Button>
                  </Grid>
                ))}
              </Grid>
              <hr />
            </section>
          )}
          {mode === "SINGLE" && (
            <section className={classes.content}>
              <BankInputForm
                handleCloseModalWithdraw={handleCloseModalWithdraw}
                handleOpenModalConfirmWithdraw={handleOpenModalConfirmWithdraw}
              />
            </section>
          )}
          {mode === "DOUBLE" && (
            <section className={classes.content}>
              {activeForm === 1 ? (
                <BankSelectionForm
                  handleCloseModalWithdraw={handleCloseModalWithdraw}
                  handleOpenModalConfirmWithdraw={
                    handleOpenModalConfirmWithdraw
                  }
                />
              ) : (
                <BankInputForm
                  handleCloseModalWithdraw={handleCloseModalWithdraw}
                  handleOpenModalConfirmWithdraw={
                    handleOpenModalConfirmWithdraw
                  }
                />
              )}
            </section>
          )}
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalWithdraw;
