import React, { memo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import LoadingAnimation from "../../../../../components/LoadingAnimation";
import SmartapesDialog from "../../../../../components/Dialog";
import PrimaryButton from "../../../../../components/buttons/PrimaryButton";
import TextButton from "../../../../../components/buttons/TextButton";
import { Stack, Typography } from "@mui/material";
import {
  deleteBankAccount,
  resetStatus as resetStatusDeleteBankAccount,
} from "../../../../../store/deleteBankAccount/deleteBankAccountSlice";
import useNotification from "../../../../../hooks/useNotification";
import { fetchBankAccountList } from "../../../../../store/getBankAccountList/getBankAccountListSlice";

function BankAccountRemove({ open, onClose, bankAccount }) {
  const dispatch = useDispatch();
  const shopData = useSelector((state) => state.auth.shopData);
  const [_msg, sendNotification] = useNotification();
  const { status: deleteBankAccountStatus, error: deleteBankAccountError } =
    useSelector((state) => state.deleteBankAccount);
  const dialogProps = {
    open,
    onClose,
    fullWidth: true,
    disableDivider: true,
    maxWidth: "sm",
    title: "Remove Bank Account",
    titleProps: {
      className: "form-dialog-title",
    },
  };

  const removeBankAccount = () => {
    dispatch(
      deleteBankAccount({
        shopId: shopData?.id,
        bankAccountId: bankAccount?.id,
      })
    );
  };

  useEffect(() => {
    if (deleteBankAccountStatus === "succeeded") {
      sendNotification({
        msg: "Bank Account deleted successfully",
        variant: "success",
      });
      onClose();
      dispatch(resetStatusDeleteBankAccount());
      dispatch(fetchBankAccountList({ shopId: shopData?.id }));
    }

    if (deleteBankAccountStatus === "failed") {
      sendNotification({
        msg: deleteBankAccountError,
        variant: "error",
      });
    }
  }, [deleteBankAccountStatus]);

  return (
    <SmartapesDialog {...dialogProps}>
      <Stack direction="column" spacing={8}>
        <Typography>Are you sure want to Remove the Bank Account?</Typography>
        <Stack direction="row" spacing={1} alignSelf="flex-end">
          <TextButton onClick={onClose}>Cancel</TextButton>
          <PrimaryButton variant="contained" onClick={removeBankAccount}>
            {/* Confirm */}
            {deleteBankAccountStatus === "loading" ? (
              <LoadingAnimation color="grey" size={24.5} thickness={2} />
            ) : (
              "Confirm"
            )}
          </PrimaryButton>
        </Stack>
      </Stack>
    </SmartapesDialog>
  );
}

export default memo(BankAccountRemove);
