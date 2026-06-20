// React
import { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";

// Helper
import { object, string, number, boolean } from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { fetchBankList } from "../../../../store/getBankList/getBankListSlice";
import { fetchBankAccountList } from "../../../../store/getBankAccountList/getBankAccountListSlice";
import { setBankData } from "../../../../store/withdraw/requestWithdrawSlice";

// MUI
import { Checkbox, Button, Tooltip } from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";

// Style
import classes from "./BankInputForm.module.scss";

// Components
import SelectSearch from "../../../SelectSearch/SelectSearch";
import InputTextField from "../../../form/InputTextField/InputTextField";

// Assets
import SgFlag from "../../../../assets/images/sg-flag.png";

// Constant
import { MAX_BANK_ACCOUNT_LIST } from "../../../../constants/bankAccount";

const BankInputForm = ({
  handleCloseModalWithdraw,
  handleOpenModalConfirmWithdraw,
}) => {
  const dispatch = useDispatch();
  const userData = useSelector((store) => store.auth);
  const [bankList, setBankList] = useState([]);
  const [savedBankCount, setSavedBankCount] = useState(0);

  // Yup schema
  const validationSchema = object({
    bankName: object().nullable().required("Please select your bank"),
    accountNumber: number("Please enter valid account number").required(
      "Please enter your account number"
    ),
    accountName: string().required("Please enter your account name"),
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
    bankName: "",
    accountNumber: 0,
    accountName: "",
    isSave: "false",
    amount: "",
    isAgree: "false",
    mode: "all",
    resolver: yupResolver(validationSchema),
  });

  const onSubmit = (data) => {
    dispatch(setBankData({ ...data, type: "NEW" }));
    handleCloseModalWithdraw();
    handleOpenModalConfirmWithdraw();
  };

  const getBankList = async () => {
    dispatch(fetchBankList({ shopId: userData.shopData.id }))
      .unwrap()
      .then((res) => {
        const bankData = res.results.map((item) => {
          return {
            ...item,
            label: item.name,
          };
        });
        setBankList(bankData);
      });
  };

  const getSavedAccount = async () => {
    dispatch(fetchBankAccountList({ shopId: userData.shopData.id }))
      .unwrap()
      .then((res) => {
        setSavedBankCount(res.total_results);
      });
  };

  useEffect(() => {
    getBankList();
    getSavedAccount();
  }, []);

  return (
    <section className={classes.containerBankForm}>
      <div className={classes.bankFormInput}>
        <label>Bank Name</label>
        <Controller
          name="bankName"
          control={control}
          render={({ field: { onChange } }) => (
            <SelectSearch
              options={bankList}
              setSelected={onChange}
              placeholder="Choose Bank Name"
            />
          )}
        />
        <p className={classes.errorText}>{errors.bankName?.message}</p>
      </div>
      <div className={classes.bankFormInput}>
        <label>Account Number</label>
        <Controller
          name="accountNumber"
          control={control}
          render={({ field: { onChange, value } }) => (
            <InputTextField
              handleChange={onChange}
              onWheel={(e) => e.target.blur()}
              type="number"
              value={value}
              placeholder="Type your account number"
            />
          )}
        />
        <p className={classes.errorText}>{errors.accountNumber?.message}</p>
      </div>
      <div className={classes.bankFormInput}>
        <label>Account Name</label>
        <Controller
          name="accountName"
          control={control}
          render={({ field: { onChange, value } }) => (
            <InputTextField
              handleChange={onChange}
              value={value}
              placeholder="Type your account name"
            />
          )}
        />
        <p className={classes.errorText}>{errors.accountName?.message}</p>
      </div>
      <div className={classes.bankFormInput}>
        <Controller
          name="isSave"
          control={control}
          render={({ field: { onChange } }) => (
            <div className={classes.checkboxInput}>
              <Checkbox
                id="saveBankCheckbox"
                sx={{
                  "&.Mui-checked": {
                    color: "#7E54F1",
                  },
                }}
                disabled={savedBankCount >= MAX_BANK_ACCOUNT_LIST}
                onChange={onChange}
              />
              <label htmlFor="saveBankCheckbox" className={classes.saveBank}>
                Save Bank Details{" "}
                {savedBankCount >= MAX_BANK_ACCOUNT_LIST && (
                  <Tooltip
                    title={`You already saved max. account (${MAX_BANK_ACCOUNT_LIST})`}
                  >
                    <InfoIcon />
                  </Tooltip>
                )}
              </label>
            </div>
          )}
        />
      </div>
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
              onWheel={(e) => e.target.blur()}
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
              <label htmlFor="agreementCheckbox" className={classes.agreement}>
                I agree to the SMART APES privacy policy for my withdrawal. I
                understand that my consent is crucial for responsibly handling
                my personal information in line with the guidelines.
              </label>
            </div>
          )}
        />
        <p className={classes.errorText}>{errors.isAgree?.message}</p>
      </div>
      <div>
        <Button
          onClick={handleSubmit(onSubmit)}
          className={classes.btnConfirm}
          fullWidth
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

export default BankInputForm;
