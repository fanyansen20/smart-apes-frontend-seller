import * as Yup from "yup";
import { EMAIL_REGEX } from "../../../constants/signUpConst";
import {
  checkEmailValidate,
  checkPhoneNumberValidate,
  checkPostalCodeValidate,
  checkShopNameValidate,
} from "./services";
import { parsePhoneNumber } from "awesome-phonenumber";

const signUpPayloadSchema = {
  shop_user: Yup.object()
    .shape({
      email: Yup.string()
        .required("Email is required")
        .matches(EMAIL_REGEX, "Invalid email address"),
      phone_number: Yup.string().required("Phone Number is required"),
      password: Yup.string()
        .required("Password is required")
        .min(8, "Password must be at least 8 characters")
        .matches(/[a-z]/, "Password must contain at least one lowercase letter")
        .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
        .matches(/[0-9]/, "Password must contain at least one number")
        .matches(
          /[!@#$%^&*]/,
          "Password must contain at least one special character"
        ),
      first_name: Yup.string().required("First Name is required"),
      last_name: Yup.string().required("Last Name is required"),
    })
    .required(),
  shop: Yup.object()
    .shape({
      name: Yup.string().required("Store Name is required"),
      desc: Yup.string().nullable(),
    })
    .required(),
  shop_address: Yup.object()
    .shape({
      country_id: Yup.string().required("Country is required"),
      state_id: Yup.string().required("State is required"),
      city_id: Yup.string().required("City is required"),
      district_id: Yup.string(),
      postal_code: Yup.string().required("Postal Code is required"),
      address_detail: Yup.string().required("Store Address is required"),
      latitude: Yup.string(),
      longitude: Yup.string(),
    })
    .required(),
};

export const signUpSchema = Yup.object().shape({
  ...signUpPayloadSchema,
  emailChecker: Yup.string()
    .nullable()
    .test("unique-email", "Email is already taken", checkEmailValidate),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("shop_user.password"), null], "Passwords must match")
    .required("Confirm password is required"),
  productTypes: Yup.array()
    .of(Yup.boolean())
    .test(
      "minimumOneProductType",
      "Please select at least one Product Type",
      (value) => value?.length > 0 && value?.filter((item) => !!item).length > 0
    )
    .test(
      "maximumOneProductType",
      "You can only choose maximum 2 options",
      (value) =>
        value?.length > 0 && value?.filter((item) => !!item).length <= 2
    ),
  isAgree: Yup.boolean()
    .test(
      "is-true",
      "You must agree SMART APES Terms and Conditions",
      (value) => value === true
    )
    .required("You must Accept and Agree SMART APES Terms and Conditions"),
  isAgreePrivacyPolicy: Yup.boolean()
    .test(
      "is-true",
      "You must agree SMART APES Privacy Policy",
      (value) => value === true
    )
    .required("You must Accept and Agree SMART APES Terms and Conditions"),
  captchaValue: Yup.string().nullable().required("You must fill the captcha"),
  shopNameChecker: Yup.string()
    .nullable()
    .test(
      "unique-shop-name",
      "Store Name is already taken",
      checkShopNameValidate
    ),
  phoneNumberChecker: Yup.string()
    .nullable()
    .test(
      "unique-phone-number",
      "Phone Number is already taken",
      checkPhoneNumberValidate
    ),
  phoneNumberInputValue: Yup.string()
    .required("Phone Number is required")
    .test(
      "valid-phone-number",
      "Phone Number is Invalid",
      (value, context) =>
        parsePhoneNumber(`+${context.parent.phone_code}${value}`).valid
    ),
  postalCodeChecker: Yup.string()
    .nullable()
    .test(
      "valid-postal-code",
      "Postal Code is Invalid",
      checkPostalCodeValidate
    ),
});
