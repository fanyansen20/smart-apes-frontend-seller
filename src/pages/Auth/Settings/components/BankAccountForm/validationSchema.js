import * as Yup from "yup";

export const bankAccountSchema = Yup.object().shape({
  withdraw_bank_id: Yup.string().required("Please Choose Bank Name"),
  account_number: Yup.string().required("Account Number is Required"),
  account_name: Yup.string().required("Account Name is Required"),
});
