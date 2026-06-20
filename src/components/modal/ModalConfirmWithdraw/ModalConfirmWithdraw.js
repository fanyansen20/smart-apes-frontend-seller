// React
import { useDispatch, useSelector } from "react-redux";
import { useDelayNavigate } from "../../../hooks/useDelayNavigate";
import useNotification from "../../../hooks/useNotification";

// Helper
import numeral from "numeral";
import { getBalanceTransactions } from "../../../store/balance/balanceTransactionsSlice";
import {
  requestWithdraw,
  resetBankData,
} from "../../../store/withdraw/requestWithdrawSlice";

// MUI & Styles
import { Backdrop, Box, Button, Fade, Modal } from "@mui/material";
import classes from "./ModalConfirmWithdraw.module.scss";

const ModalConfirmWithdraw = ({
  openModalConfirmWithdraw,
  handleCloseModalConfirmWithdraw,
  getProcessingWithdraw,
  getShopBalance,
}) => {
  const dispatch = useDispatch();
  const delayNavigate = useDelayNavigate();
  const userData = useSelector((store) => store.auth);
  const withdrawData = useSelector((store) => store.requestWithdraw);
  const [_msg, sendNotification] = useNotification();

  const submitData = async () => {
    try {
      const payload = {
        amount: withdrawData.amount,
      };

      if (withdrawData.type === "NEW") {
        payload.bank_id = withdrawData.bankData.id;
        payload.account_name = withdrawData.accountName;
        payload.account_number = withdrawData.accountNumber.toString();
        payload.save_bank_account = withdrawData.saveBankAccount;
      }

      await dispatch(
        requestWithdraw({
          shopId: userData.shopData.id,
          bankAccountId: withdrawData.accountData.id,
          payload,
        })
      )
        .unwrap()
        .catch((err) => {
          throw new Error(err);
        });

      getShopBalance();
      getProcessingWithdraw();
      dispatch(getBalanceTransactions({ shopId: userData.shopData.id }));

      sendNotification({
        msg: "Successfully request balance withdraw",
        variant: "success",
      });

      delayNavigate("/balance", 500);
    } catch (err) {
      sendNotification({
        msg: "Unable to request balance withdraw",
        variant: "error",
      });
    } finally {
      dispatch(resetBankData());
      handleCloseModalConfirmWithdraw();
    }
  };

  const handleCancelWithdraw = () => {
    dispatch(resetBankData());
    handleCloseModalConfirmWithdraw();
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalConfirmWithdraw}
      onClose={handleCloseModalConfirmWithdraw}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalConfirmWithdraw}>
        <Box>
          <p className={classes.modalTitle}>Confirm Withdrawal</p>
          <p className={classes.modalSubtitle}>
            Are you sure want to withdraw your money?
          </p>
          <div className={classes.bankAccountInfo}>
            <div className={classes.infoItem}>
              <p className={classes.infoTitle}>Bank Name</p>
              <div className={classes.logoWrapper}>
                <img
                  src={withdrawData?.bankData?.logo_url}
                  alt={withdrawData?.bankData?.name}
                />
                <p className={classes.infoContent}>
                  {withdrawData?.bankData?.name}
                </p>
              </div>
            </div>
            <div className={classes.infoItem}>
              <p className={classes.infoTitle}>Account Number</p>
              <p className={classes.infoContent}>
                {withdrawData?.accountNumber}
              </p>
            </div>
            <div className={classes.infoItem}>
              <p className={classes.infoTitle}>Account Name</p>
              <p className={classes.infoContent}>{withdrawData?.accountName}</p>
            </div>
            <div className={classes.infoItem}>
              <p className={classes.infoTitle}>Withdraw Amount</p>
              <p className={classes.infoContent}>
                S$ {numeral(withdrawData?.amount).format("0,0.00")}
              </p>
            </div>
          </div>
          <div>
            <Button
              onClick={submitData}
              className={classes.btnConfirm}
              fullWidth
            >
              Yes, Proceed to Withdraw
            </Button>
            <Button
              onClick={handleCancelWithdraw}
              className={classes.btnCancel}
              fullWidth
            >
              Cancel
            </Button>
          </div>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalConfirmWithdraw;
