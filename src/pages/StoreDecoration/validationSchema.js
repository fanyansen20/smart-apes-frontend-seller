import * as Yup from "yup";
import { MAX_IMAGE_FILE_SIZE } from "../../constants/storeDecorationConst";

export const storeDecorationPayloadSchema = Yup.object().shape({
  store_banner: Yup.mixed()
    .required("Store Banner is Required")
    .test("imageSize", "Image size is more than 2 MB ", (value) => {
      if (typeof value === "string") {
        return typeof value === "string";
      }
      return value?.size <= MAX_IMAGE_FILE_SIZE;
    }),
  store_logo: Yup.mixed()
    .required("Store Logo is Required")
    .test("imageSize", "Image size is more than 2 MB ", (value) => {
      if (typeof value === "string") {
        return typeof value === "string";
      }
      return value?.size <= MAX_IMAGE_FILE_SIZE;
    }),
  desc: Yup.string().required("Store Description is Required"),
  is_show_featured_products: Yup.boolean(),
});
