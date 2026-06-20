import { Stack } from "@mui/material";
import { capitalCase } from "change-case";
import React, { memo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useForm, Controller } from "react-hook-form";
import TextField from "../../../../../components/input/TextField";
import SelectInput from "../../../../../components/Select";
import SmartapesDialog from "../../../../../components/Dialog";
import PrimaryButton from "../../../../../components/buttons/PrimaryButton";
import TextButton from "../../../../../components/buttons/TextButton";
import { fetchBankList } from "../../../../../store/getBankList/getBankListSlice";
import "./style.scss";
import { yupResolver } from "@hookform/resolvers/yup";
import { bankAccountSchema } from "./validationSchema";
import {
  addBankAccount,
  resetStatus as resetStatusAddBankAccount,
} from "../../../../../store/addBankAccount/addBankAccountSlice";
import useNotification from "../../../../../hooks/useNotification";
import { fetchBankAccountList } from "../../../../../store/getBankAccountList/getBankAccountListSlice";
import LoadingAnimation from "../../../../../components/LoadingAnimation";
import {
  editBankAccount,
  resetStatus as resetStatusEditBankAccount,
} from "../../../../../store/editBankAccount/editBankAccountSlice";

function BankAccountForm({ open, action, onClose, bankAccount }) {
  const dispatch = useDispatch();
  const shopData = useSelector((state) => state.auth.shopData);
  const {
    data: bankListDatas,
    status: statusGetBankListData,
    error: errorGetBankListData,
  } = useSelector((state) => state.getBankList);
  const { status: statusAddBankAccount, error: errorAddBankAccount } =
    useSelector((state) => state.addBankAccount);
  const { status: statusEditBankAccount, error: errorEditBankAccount } =
    useSelector((state) => state.editBankAccount);
  const [_msg, sendNotification] = useNotification();
  const {
    control,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    mode: "all",
    defaultValues: {
      withdraw_bank_id: "",
      account_number: "",
      account_name: "",
      bank_list_items: [],
    },
    shouldFocusError: true,
    resolver: yupResolver(bankAccountSchema),
  });

  const handleClose = () => {
    // Close Form Dialog/Modal
    onClose();

    // Reset All Values and Errors Message
    reset({
      withdraw_bank_id: "",
      account_number: "",
      account_name: "",
      bank_list_items: watch("bank_list_items"),
    });
  };

  const onSubmit = (values) => {
    if (action === "add") {
      dispatch(addBankAccount({ shop_id: shopData?.id, ...values }));
    }

    if (action === "edit") {
      dispatch(
        editBankAccount({
          shop_id: shopData?.id,
          bank_account_id: bankAccount?.id,
          ...values,
        })
      );
    }
  };

  useEffect(() => {
    dispatch(fetchBankList({ shopId: shopData?.id }));
  }, []);

  useEffect(() => {
    if (action === "edit") {
      reset({
        bank_list_items: watch("bank_list_items"),
        ...bankAccount,
      });
    }
  }, [action]);

  useEffect(() => {
    if (statusGetBankListData === "succeeded") {
      const bankListSelectItems = bankListDatas?.map((data) => ({
        value: data?.id,
        label: data?.name,
        iconSrc: data?.logo_url,
      }));
      setValue("bank_list_items", bankListSelectItems);
    }

    if (statusGetBankListData === "failed") {
      sendNotification({
        msg: errorGetBankListData,
        variant: "error",
      });
    }
  }, [statusGetBankListData]);

  useEffect(() => {
    if (statusAddBankAccount === "succeeded") {
      sendNotification({
        msg: "Bank Account added successfully",
        variant: "success",
      });
      dispatch(resetStatusAddBankAccount());
      dispatch(fetchBankAccountList({ shopId: shopData?.id }));
      handleClose();
    }

    if (statusAddBankAccount === "failed") {
      sendNotification({
        msg: errorAddBankAccount,
        variant: "error",
      });
    }
  }, [statusAddBankAccount]);

  useEffect(() => {
    if (statusEditBankAccount === "succeeded") {
      sendNotification({
        msg: "Bank Account updated successfully",
        variant: "success",
      });
      dispatch(resetStatusEditBankAccount());
      dispatch(fetchBankAccountList({ shopId: shopData?.id }));
      handleClose();
    }

    if (statusEditBankAccount === "failed") {
      sendNotification({
        msg: errorEditBankAccount,
        variant: "error",
      });
    }
  }, [statusEditBankAccount]);

  const dialogProps = {
    open,
    onClose: handleClose,
    fullWidth: true,
    disableDivider: true,
    maxWidth: "sm",
    title: `${capitalCase(action || "")} Bank Account`,
    titleProps: {
      className: "form-dialog-title",
    },
  };

  return (
    <SmartapesDialog {...dialogProps}>
      <Stack direction="column" spacing={2}>
        <Controller
          name="withdraw_bank_id"
          control={control}
          render={({ field: { onChange, value } }) => (
            <SelectInput
              name="withdraw_bank_id"
              labelSelect="Bank Name"
              onChange={onChange}
              placeholder="Choose Bank Name"
              defaultValue={value}
              itemValues={watch("bank_list_items")}
              error={Boolean(errors?.withdraw_bank_id)}
              helperText={errors?.withdraw_bank_id?.message}
            />
          )}
        />
        <Controller
          name="account_number"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              type="number"
              fullWidth
              label="Account Number"
              placeholder="Type your account number"
              error={Boolean(errors?.account_number)}
              helperText={errors?.account_number?.message}
            />
          )}
        />
        <Controller
          name="account_name"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label="Account Name"
              placeholder="Type your account name"
              error={Boolean(errors?.account_name)}
              helperText={errors?.account_name?.message}
            />
          )}
        />
        <PrimaryButton variant="contained" onClick={handleSubmit(onSubmit)}>
          {/* Submit */}
          {statusAddBankAccount === "loading" ||
          statusEditBankAccount === "loading" ? (
            <LoadingAnimation color="grey" size={24.5} thickness={2} />
          ) : (
            "Submit"
          )}
        </PrimaryButton>
        <TextButton onClick={handleClose}>Cancel</TextButton>
      </Stack>
    </SmartapesDialog>
  );
}

export default memo(BankAccountForm);
