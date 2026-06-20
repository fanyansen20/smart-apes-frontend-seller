import * as Yup from "yup";
import { store } from "../../config/store";
import ReactPlayer from "react-player/youtube";
import { initNumber } from "../../utils";

export const productPhotosSchema = {
  productAdditionalImages: Yup.array().of(
    Yup.mixed().test("imageSize", "Image size is more than 2 MB ", (value) => {
      // Return True Boolean to Prevent image file size error validation if image is url string
      if (typeof value === "string") {
        return typeof value === "string";
      }

      // Check if size of file image is less than 2MB then return true to prevent error validation
      // if not it will return false to show the error validation and tell the image size is more than 2MB
      return value?.size <= 2000000;
    })
  ),
  productImageCovers: Yup.mixed()
    .required("Main Photo is Required")
    .test("imageFileFormat", "File type must be an image", (value) => {
      // Return True Boolean to Prevent image file format error validation if image is url string
      if (typeof value === "string") {
        return typeof value === "string";
      }

      // Check if type from file object is image then return true to prevent error validation
      // if not it will return false to show the error validation and tell the file object is not image type
      return value?.type?.includes("image");
    })
    .test("imageSize", "Image size is more than 2 MB ", (value) => {
      // Return True Boolean to Prevent image file size error validation if image is url string
      if (typeof value === "string") {
        return typeof value === "string";
      }

      // Check if size of file image is less than 2MB then return true to prevent error validation
      // if not it will return false to show the error validation and tell the image size is more than 2MB
      return value?.size <= 2000000;
    }),
  additional_video_urls: Yup.array().of(
    Yup.string()
      .url("Product Video URL is not valid")
      .test(
        "videoURL",
        "Product Video URL must be a YouTube Video URL",
        (value) => !value || ReactPlayer.canPlay(value)
      )
  ),
};

export const productInformationPayloadSchema = {
  title: Yup.string().required("Product Name is Required"),
  is_featured: Yup.boolean().default(false),
  desc: Yup.string()
    .required("Product Description is Required")
    .min(10, "Product Description must have a minimum of 10 characters"),
  child_category_id: Yup.string().required("Product Category is Required"),
};

export const productInformationSchema = {
  ...productInformationPayloadSchema,
  specificationsList: Yup.array().of(
    Yup.object().shape({
      id: Yup.string().nullable(),
      title: Yup.string().required("Specification Key is required"),
      specification_value: Yup.string().required(
        "Specification Value is required"
      ),
    })
  ),
  titleChecker: Yup.string()
    .nullable()
    .test(
      "titleIsExist",
      "Product Name is already inside the Product List",
      () => {
        const { productByName } = store.getState();
        const { notExits } = productByName;

        return notExits;
      }
    ),
};

const priceSchema = Yup.number()
  .typeError("Price is required")
  .min(0.01, "Price must be more than 0");

const discountSchema = Yup.object().shape({
  status: Yup.string().oneOf(["ACTIVE", "INACTIVE"]),
  final_price: Yup.mixed().when("status", {
    is: "ACTIVE",
    then: Yup.number()
      .typeError("Discount Price is Required")
      .min(0.01, "Discount Price must be more than 0")
      .test({
        name: "lessThanBasePrice",
        message: "Discount Price must be less than Base Price",
        test: function (value) {
          // You can access the stock field with `this.parent`.

          return (
            value <
            this.from.find((values) =>
              Object.keys(values.value).includes("base_price")
            ).value.base_price
          );
        },
      }),
  }),
});

const variant_details = Yup.array().of(
  Yup.object().shape({
    base_price: priceSchema,
    stock: Yup.number()
      .typeError("Product Stock is Required")
      .positive("Product Stock must be more than 0"),
    min_order: Yup.number()
      .typeError("Minimum Order is Required")
      .positive("Minimum Order must be more than 0")
      .test({
        name: "max",
        exclusive: false,
        params: {},
        message: "Minimum Order must be less than Product Stock",
        test: function (value) {
          // You can access the stock field with `this.parent`.

          return isNaN(this.parent.stock)
            ? isNaN(this.parent.stock)
            : value <= this.parent.stock;
        },
      }),
    sku: Yup.string().nullable(),
    discount: discountSchema,
    product_availability: Yup.string()
      .oneOf(["LIMITED", "UNLIMITED", "EMPTY"])
      .required("Product Availability is Required"),
    is_main: Yup.boolean().required(),
    is_enabled: Yup.boolean().required(),
    weight: Yup.object().shape({
      value: Yup.number()
        .typeError("Weight is Required")
        .positive("Width must be more than 0")
        .min(1, "Weight must be filled with 1 - 30000 Gram")
        .max(30000, "Weight must be filled with 1 - 30000 Gram"),
      unit: Yup.string(),
    }),
    dimension: Yup.object().shape({
      width: Yup.number()
        .typeError("Width is Required")
        .min(1, "Width must be filled with 1 - 1400 mm")
        .max(1400, "Width must be filled with 1 - 1400 mm")
        .test({
          name: "totalMax",
          exclusive: false,
          params: {},
          message: "Product Volume must be less than or equal to 3000 mm",
          test: function () {
            // You can access the stock field with `this.parent`.
            const { width, length, height } = this.parent;

            return (
              initNumber(width) + initNumber(length) + initNumber(height) <=
              3000
            );
          },
        }),
      height: Yup.number()
        .typeError("Height is Required")
        .min(1, "Height must be filled with 1 - 1400 mm")
        .max(1400, "Height must be filled with 1 - 1400 mm")
        .test({
          name: "totalMax",
          exclusive: false,
          params: {},
          message: "Product Volume must be less than or equal to 3000 mm",
          test: function () {
            // You can access the stock field with `this.parent`.
            const { width, length, height } = this.parent;

            return (
              initNumber(width) + initNumber(length) + initNumber(height) <=
              3000
            );
          },
        }),
      length: Yup.number()
        .typeError("Length is Required")
        .min(1, "Length must be filled with 1 - 1400 mm")
        .max(1400, "Length must be filled with 1 - 1400 mm")
        .test({
          name: "totalMax",
          exclusive: false,
          params: {},
          message: "Product Volume must be less than or equal to 3000 mm",
          test: function () {
            // You can access the stock field with `this.parent`.
            const { width, length, height } = this.parent;

            return (
              initNumber(width) + initNumber(length) + initNumber(height) <=
              3000
            );
          },
        }),
      unit: Yup.string(),
    }),
  })
);

export const stockAndPrice = {
  status: Yup.string()
    .default("ACTIVE")
    .oneOf(["ACTIVE", "INACTIVE"], "Invalid Product Status")
    .required(),
};

export const rowsVariantSchema = Yup.array().of(
  Yup.object().shape({
    variantType: Yup.string()
      .test({
        name: "variantNameUniqueCheck",
        message: "Variant name can’t be the same",
        test: function () {
          const { rowsVariant } = this.from[this.from.length - 1].value;

          if (rowsVariant?.length > 0) {
            return (
              new Set(rowsVariant.map((item) => item.variantType)).size >=
              rowsVariant.length
            );
          }

          return true; // It's not Error, So It will not returning error message
        },
      })
      .required("Variant Name is required"),
    variantValue: Yup.array()
      .of(Yup.string().nullable())
      .min(1, "Variant Value is required")
      .test({
        name: "variantNameUniqueCheck",
        message: "Variant value can’t be the same",
        test: function (value, context) {
          const { rowsVariant } = this.from[this.from.length - 1].value;
          const currentIndex = context.options.index;
          const isValuesNotSame = new Set(value).size === value.length;

          if (!isValuesNotSame) {
            return isValuesNotSame; // It will return validation error if there is same values
          }

          if (rowsVariant?.length > 0) {
            return !value.every((item) =>
              rowsVariant
                ?.find((_item, index) => index !== currentIndex)
                ?.variantValue?.map((item) => item?.toUpperCase())
                ?.includes(item.toUpperCase())
            );
          }

          return true; // It's not Error, So It will not returning error message
        },
      }),
  })
);

export const variantListSchema = Yup.array().of(
  Yup.object().shape({
    productVariantImg: Yup.mixed().test(
      "imageSize",
      "Image size is more than 2 MB ",
      (value) => {
        if (!value) {
          return !value;
        }

        if (typeof value === "string") {
          return typeof value === "string";
        }

        return value?.size <= 2000000;
      }
    ),
    details: Yup.array().of(
      Yup.object().shape({
        base_price: priceSchema,
        stock: Yup.number()
          .typeError("Stock is Required")
          .positive("Stock must be more than 0"),
        min_order: Yup.number()
          .typeError("Minimum Order is Required")
          .positive("Minimum Order must be more than 0")
          .test({
            name: "max",
            exclusive: false,
            params: {},
            message: "Minimum Order must be less than Product Stock",
            test: function (value) {
              // You can access the stock field with `this.parent`.

              return isNaN(this.parent.stock)
                ? isNaN(this.parent.stock)
                : value <= this.parent.stock;
            },
          }),
        discount: discountSchema,
        sku: Yup.string().nullable(),
      })
    ),
  })
);

export const addProductsSchema = Yup.object().shape({
  ...productPhotosSchema,
  ...productInformationSchema,
  ...stockAndPrice,
  variant_details,
  rowsVariant: rowsVariantSchema,
  variantList: variantListSchema,
});
