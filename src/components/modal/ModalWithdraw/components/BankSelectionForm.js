// React
import { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";

// Helper
import { object, number, boolean } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { fetchBankAccountList } from "../../../../store/getBankAccountList/getBankAccountListSlice";
import { setBankData } from "../../../../store/withdraw/requestWithdrawSlice";

// MUI
import { Checkbox, Button, Grid } from "@mui/material";

// Style
import classes from "./BankSelectionForm.module.scss";

// Components
import InputTextField from "../../../form/InputTextField/InputTextField";

// Assets
import SgFlag from "../../../../assets/images/sg-flag.png";
import { ReactComponent as NoBankAccountIllustration } from "../../../../assets/images/no-bank-account.svg";

const BankSelectionForm = ({
  handleCloseModalWithdraw,
  handleOpenModalConfirmWithdraw,
}) => {
  const dispatch = useDispatch();
  const userData = useSelector((store) => store.auth);
  const [bankAccountList, setBankAccountList] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState({});

  // Yup schema
  const validationSchema = object({
    amount: number()
      .typeError("Please enter valid number")
      .moreThan(0, "Please enter valid number")
      .test(
        "allowedMinimumAmount",
        "Withdraw Amount can't be less than 10",
        (value) => value >= 10
      )
      .required("Please enter withdraw amount"),
    isAgree: boolean()
      .required("Please accept SmartApes terms before continue")
      .oneOf([true], "Please accept SmartApes terms before continue"),
  });

  const {
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    mode: "all",
    resolver: yupResolver(validationSchema),
  });

  const getBankAccountList = async () => {
    dispatch(fetchBankAccountList({ shopId: userData.shopData.id }))
      .unwrap()
      .then((res) => {
        setBankAccountList(res.results);
      });
  };

  const handleSelectAccount = (item) => setSelectedAccount(item);

  const onSubmit = (data) => {
    dispatch(
      setBankData({
        ...data,
        accountName: selectedAccount.account_name,
        accountNumber: selectedAccount.account_number,
        bankName: selectedAccount.WithdrawBank,
        accountData: selectedAccount,
        type: "EXISTING",
      })
    );
    handleCloseModalWithdraw();
    handleOpenModalConfirmWithdraw();
  };

  useEffect(() => {
    getBankAccountList();
  }, []);

  return (
    <section className={classes.containerBankSelectionForm}>
      {bankAccountList?.length > 0 ? (
        <div>
          <Grid container spacing={1.5}>
            {bankAccountList.map((bankAccount, index) => (
              <Grid key={index} item md={12}>
                <div
                  onClick={() => handleSelectAccount(bankAccount)}
                  className={
                    selectedAccount?.id === bankAccount?.id
                      ? classes.containerBankAccount__active
                      : classes.containerBankAccount
                  }
                >
                  <img
                    src={bankAccount?.WithdrawBank?.logo_url}
                    alt={bankAccount?.WithdrawBank?.name}
                  />
                  <div>
                    <p>{bankAccount.account_name}</p>
                    <p>{bankAccount.account_number}</p>
                  </div>
                </div>
              </Grid>
            ))}
          </Grid>
          <hr />
          <div className={classes.bankFormInput}>
            <label>Withdraw Amount</label>
            <Controller
              name="amount"
              control={control}
              render={({ field: { onChange, value, ref } }) => (
                <InputTextField
                  value={value}
                  type="number"
                  inputRef={ref}
                  handleChange={onChange}
                  placeholder="Type the amount"
                  flagIcon={SgFlag}
                />
              )}
            />
            <p className={classes.errorText}>{errors.amount?.message}</p>
          </div>
          <div className={classes.bankFormInput}>
            <Controller
              name="isAgree"
              control={control}
              render={({ field: { onChange } }) => (
                <div className={classes.checkboxInput}>
                  <Checkbox
                    id="agreementCheckbox"
                    sx={{
                      "&.Mui-checked": {
                        color: "#7E54F1",
                      },
                    }}
                    onChange={onChange}
                  />
                  <label
                    htmlFor="agreementCheckbox"
                    className={classes.agreement}
                  >
                    I agree to the SMART APES privacy policy for my withdrawal.
                    I understand that my consent is crucial for responsibly
                    handling my personal information in line with the
                    guidelines.
                  </label>
                </div>
              )}
            />
            <p className={classes.errorText}>{errors.isAgree?.message}</p>
          </div>
        </div>
      ) : (
        <div className={classes.noBank}>
          <NoBankAccountIllustration />
          <h3>No Bank Account</h3>
          <h5>
            No Bank Account saved at this time. Try to add new bank account
          </h5>
        </div>
      )}
      <div>
        <Button
          onClick={handleSubmit(onSubmit)}
          className={classes.btnConfirm}
          fullWidth
          disabled={!selectedAccount?.id}
        >
          Submit
        </Button>
        <Button
          onClick={handleCloseModalWithdraw}
          className={classes.btnCancel}
          fullWidth
        >
          Cancel
        </Button>
      </div>
    </section>
  );
};

export default BankSelectionForm;
