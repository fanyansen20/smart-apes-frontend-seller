import { store } from "../../../config/store";
import {
  fetchEmailCheck,
  resetStatus as resetStatusCheckEmail,
} from "../../../store/checkEmail/checkEmailSlice";
import { fetchShopNameCheck } from "../../../store/checkShopName/checkShopNameSlice";
import { fetchPhoneNumberCheckSlice } from "../../../store/checkPhoneNumber/checkPhoneNumberSlice";
import { fetchPostalCodeCheck } from "../../../store/checkPostalCode/checkPostalCodeSlice";

export const checkEmailValidate = async (value) => {
  const { emailCheck } = store.getState();
  const { message, currentEmail } = emailCheck;

  if (value === currentEmail && message) {
    return false;
  }

  if (value) {
    const fetchEmail = new Promise((resolve) => {
      store.dispatch(fetchEmailCheck({ email: value })).then((result) => {
        if (typeof result?.payload === "boolean") {
          store.dispatch(resetStatusCheckEmail());
        }
        resolve(result);
      });
    });
    const { payload } = await fetchEmail;
    const statusCode = payload?.response?.status || payload?.code;

    return statusCode === 200;
  }

  return true;
};

export const checkShopNameValidate = async (value) => {
  const { shopNameCheck } = store.getState();
  const { message } = shopNameCheck;

  if (!value) {
    return !value;
  }
  if (message) {
    return Boolean(!message);
  }

  return (
    (await store
      .dispatch(fetchShopNameCheck({ shopName: value }))
      .then(
        (result) => result?.payload?.status || result?.payload?.response?.status
      )) === 404
  );
};

export const checkPhoneNumberValidate = async (value) => {
  const { phoneNumberCheck } = store.getState();
  const { message } = phoneNumberCheck;

  if (!value) {
    return;
  }

  if (message) {
    return Boolean(!message);
  }

  const status = await store
    .dispatch(fetchPhoneNumberCheckSlice({ phoneNumber: value }))
    .unwrap()
    .then(() => true)
    .catch(() => false);

  return status;
};

export const checkPostalCodeValidate = async (value, context) => {
  const { postalCodeCheck } = store.getState();
  const { message } = postalCodeCheck;
  const { shop_address } = context.parent;

  if (!value) {
    return !value;
  }

  if (message) {
    return Boolean(!message);
  }

  return await store
    .dispatch(
      fetchPostalCodeCheck({
        postal_code: value,
        country_id: shop_address?.country_id,
      })
    )
    .then((result) => result?.payload?.is_postal_code_valid);
};

export const statusChecker = async ({
  success,
  error,
  executeIfSuccess,
  executeIfError,
}) => {
  const statusChecker = new Promise((resolve) => {
    if (success) {
      resolve(success);
      if (executeIfSuccess) {
        executeIfSuccess();
      }
    }

    if (error) {
      if (executeIfError) {
        executeIfError();
      }
    }
  });

  const result = await statusChecker;

  return result;
};
