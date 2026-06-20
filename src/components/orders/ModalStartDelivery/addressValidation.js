import { string, object } from "yup";
import { validateZipCode } from "../../../helper/validateZipCode";

// Yup schema
export const userAddressSchema = object({
  contactPerson: string().required("Please enter contact person name"),
  phoneNumber: string()
    .min(8, "Phone number should be 8 digits")
    .max(8, "Phone number should be 8 digits")
    .matches(/^[0-9]+$/, "Must be only number")
    .required("Please enter your valid phone number"),
  zipCode: string()
    .matches(/^[0-9]+$/, "Please insert valid ZIP Code")
    .required("Please enter your ZIP Code")
    .test({
      name: "is-validate-zip-code",
      message: "Zip code not valid",
      skipAbsent: true,
      test: async (value) => {
        if (!value) return;

        if (value?.length < 6 || value.length > 6) {
          return false;
        }
        const isValidZipCode = await validateZipCode(value);

        if (!isValidZipCode) {
          return false;
        }

        return true;
      },
    }),
  fullAddress: string().required("Please enter your address"),
});
