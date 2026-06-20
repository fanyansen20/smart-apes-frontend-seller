import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Card, Stack, Typography } from "@mui/material";
import { MAX_BANK_ACCOUNT_LIST } from "../../../../../constants/bankAccount";
import PrimaryButton from "../../../../../components/buttons/PrimaryButton";
import SecondaryButton from "../../../../../components/buttons/SecondaryButton";
import { ReactComponent as CirclePlusIcon } from "../../../../../assets/icons/circle-plus-icon.svg";
import { ReactComponent as NoBankAccountIllustration } from "../../../../../assets/images/no-bank-account.svg";
import { fetchBankAccountList } from "../../../../../store/getBankAccountList/getBankAccountListSlice";
import AddIcon from "@mui/icons-material/Add";
import BankAccountForm from "../BankAccountForm";
import BankAccountRemove from "../BankAccountRemove";
import "./style.scss";

function BankAccountList() {
  const dispatch = useDispatch();
  const shopData = useSelector((state) => state.auth.shopData);
  const { data: bankAccountDatas } = useSelector(
    (state) => state.getBankAccountList
  );
  const [bankAccountAction, setBankAccountAction] = useState(null);
  const [openRemoveDialog, setOpenRemoveDialog] = useState(false);
  const [selectedBankAccount, setSelectedBankAccount] = useState({});

  const editBankAccount = (bankAccount) => {
    setSelectedBankAccount(bankAccount);
    setBankAccountAction("edit");
  };

  const confirmationRemove = (bankAccount) => {
    setSelectedBankAccount(bankAccount);
    setOpenRemoveDialog(true);
  };

  useEffect(() => {
    dispatch(fetchBankAccountList({ shopId: shopData?.id }));
  }, []);

  const actionsDialog = () => {
    return (
      <>
        <BankAccountForm
          open={Boolean(bankAccountAction)}
          action={bankAccountAction}
          bankAccount={selectedBankAccount}
          onClose={() => setBankAccountAction(null)}
        />
        <BankAccountRemove
          open={openRemoveDialog}
          bankAccount={selectedBankAccount}
          onClose={() => setOpenRemoveDialog(false)}
        />
      </>
    );
  };

  if (!bankAccountDatas.length) {
    return (
      <Stack
        direction="column"
        alignItems="center"
        justifyContent="center"
        className="no-bank-account"
        gap="0.62rem"
      >
        <NoBankAccountIllustration />
        <Typography className="no-bank-account-text">
          No Bank Account
        </Typography>
        <Typography className="no-bank-account-desc">
          No Bank Account saved at this time. Try to add new bank account
        </Typography>
        <PrimaryButton
          size="small"
          startIcon={<AddIcon />}
          className="bank-account-action-btn"
          variant="contained"
          onClick={() => setBankAccountAction("add")}
        >
          Add Account
        </PrimaryButton>
        {actionsDialog()}
      </Stack>
    );
  }

  return (
    <Stack direction="column" px={2} py="1.25rem" gap="0.9rem">
      <Typography className="content-title" variant="h6">
        Bank Account ({bankAccountDatas.length}/{MAX_BANK_ACCOUNT_LIST})
      </Typography>
      <Typography variant="body2">
        Manage your Bank Account with single click
      </Typography>
      {bankAccountDatas.length !== MAX_BANK_ACCOUNT_LIST && (
        <Card
          variant="outlined"
          className="add-bank-account-card"
          component="button"
          onClick={() => setBankAccountAction("add")}
        >
          <Stack
            p="1.25rem"
            gap="1.25rem"
            direction="row"
            alignItems="center"
            justifyContent="center"
          >
            <CirclePlusIcon />
            <Typography variant="body2" className="add-bank-account-text">
              Add New Bank Account
            </Typography>
          </Stack>
        </Card>
      )}
      {bankAccountDatas?.map((bankAccountData) => (
        <Card key={bankAccountData?.id} variant="outlined">
          <Stack
            direction="row"
            alignItems="center"
            px="1.88rem"
            py="1.68rem"
            justifyContent="space-between"
          >
            <Stack direction="row" gap="1.25rem" alignItems="center">
              <img
                className="bank-account-img"
                src={bankAccountData?.WithdrawBank?.logo_url}
                alt={bankAccountData?.WithdrawBank?.name}
              />
              <Stack direction="column">
                <Typography className="bank-account-name">
                  {bankAccountData.account_name}
                </Typography>
                <Typography variant="body2">
                  {bankAccountData.account_number}
                </Typography>
              </Stack>
            </Stack>
            <Stack direction="row" gap="0.625rem">
              <SecondaryButton
                size="small"
                className="bank-account-action-btn"
                variant="outlined"
                onClick={() => confirmationRemove(bankAccountData)}
              >
                Remove Bank
              </SecondaryButton>
              <PrimaryButton
                size="small"
                className="bank-account-action-btn"
                variant="contained"
                onClick={() => editBankAccount(bankAccountData)}
              >
                Edit Bank
              </PrimaryButton>
            </Stack>
          </Stack>
        </Card>
      ))}
      {actionsDialog()}
    </Stack>
  );
}

export default BankAccountList;
