// React
import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";

// MUI
import InputTextField from "../../../../Settings/components/Form/InputTextField/InputTextField";
import BlueCheckBox from "../../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";

// Components
import { CustomPrice, CustomStock } from "../BundleDetails";

// Styles
import classes from "./BundleDetailsWithoutVariant.module.scss";

const BundleDetailsWithoutVariant = ({
  bundle,
  displayCheckbox,
  indexProduct,
  checkedProducts,
  handleProductCheckbox,
  detailsView = false,
}) => {
  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext();

  const handleChangeDiscountPrice = (e, indexProduct) => {
    const value = e.target.value;
    const originalPrice =
      bundle?.variant_details?.[0]?.base_price?.$numberDecimal;
    const percentage = (parseFloat(value || 0) / originalPrice) * 100;
    const discountPercentage = 100 - percentage;

    if (parseFloat(value) > parseFloat(originalPrice)) {
      setValue(
        `items.[${indexProduct}].variantDetails.[0].discountPercentage`,
        100,
        {
          shouldValidate: true,
        }
      );
    } else {
      setValue(
        `items.[${indexProduct}].variantDetails.[0].discountPercentage`,
        discountPercentage,
        {
          shouldValidate: true,
        }
      );
    }
  };

  const handleChangeDiscountPercentage = (e, indexProduct) => {
    const value = e.target.value;
    const originalPrice =
      bundle?.variant_details?.[0]?.base_price?.$numberDecimal;
    const discountedPrice =
      originalPrice - (parseFloat(value || 0) / 100) * originalPrice;

    if (parseFloat(value) > parseFloat(100)) {
      setValue(
        `items.[${indexProduct}].variantDetails.[0].discountFinalPrice`,
        originalPrice,
        {
          shouldValidate: true,
        }
      );
    } else {
      setValue(
        `items.[${indexProduct}].variantDetails.[0].discountFinalPrice`,
        discountedPrice,
        {
          shouldValidate: true,
        }
      );
    }
  };

  const setDefaultValuePrice = () => {
    bundle?.variant_details?.map((variant, idxVariant) => {
      setValue(
        `items.[${indexProduct}].variantDetails.[${idxVariant}].basePrice`,
        variant?.base_price?.$numberDecimal
      );
    });
  };

  const setDisplayValues = () => {
    setValue(
      `items.[${indexProduct}].variantDetails.[0].discountFinalPrice`,
      bundle?.variant_details?.[0]?.discount_final_price
    );
    setValue(
      `items.[${indexProduct}].variantDetails.[0].discountPercentage`,
      bundle?.variant_details?.[0]?.discount_percent
    );
    setValue(`items.[${indexProduct}].qty`, bundle?.qty);
  };

  useEffect(() => {
    if (!detailsView) {
      setDefaultValuePrice();
    } else {
      setDisplayValues();
    }
  }, []);

  return (
    <div className={classes.bundleItem}>
      <div className={classes.product}>
        {displayCheckbox && (
          <BlueCheckBox
            checked={checkedProducts.includes(bundle?.id)}
            onChange={(e) => handleProductCheckbox(e, bundle?.id)}
          />
        )}
        <img src={bundle?.cover_image_url} alt={bundle?.title} />
        <p>{bundle?.title}</p>
      </div>
      <div>
        {bundle?.variant_details?.[0]?.base_price_string ||
          bundle?.price_range_string}
      </div>
      <div>
        {/* Hidden input to get save base price */}
        <div style={{ display: "none" }}>
          <Controller
            name={`items.[${indexProduct}].variantDetails.[0].basePrice`}
            control={control}
            render={({ field: { ref, value } }) => (
              <InputTextField
                value={value}
                inputRef={ref}
                inputComponent={CustomPrice}
              />
            )}
          />
        </div>
        <Controller
          name={`items.[${indexProduct}].variantDetails.[0].discountFinalPrice`}
          control={control}
          defaultValue={""}
          render={({ field: { onChange, value, ref } }) => (
            <InputTextField
              value={value}
              inputRef={ref}
              disabled={detailsView}
              handleChange={(e) => {
                onChange(e);
                handleChangeDiscountPrice(e, indexProduct);
              }}
              inputComponent={CustomPrice}
              helperText={
                errors?.items?.[indexProduct]?.variantDetails?.[0]
                  .discountFinalPrice?.message
              }
            />
          )}
        />
      </div>
      <div>
        <Controller
          name={`items.[${indexProduct}].variantDetails.[0].discountPercentage`}
          control={control}
          defaultValue={""}
          render={({ field: { onChange, value, ref } }) => (
            <InputTextField
              value={value}
              inputRef={ref}
              disabled={detailsView}
              handleChange={(e) => {
                onChange(e);
                handleChangeDiscountPercentage(e, indexProduct);
              }}
              inputComponent={CustomPrice}
              helperText={
                errors?.items?.[indexProduct]?.variantDetails?.[0]
                  .discountPercentage?.message
              }
            />
          )}
        />
      </div>
      <div>
        <Controller
          name={`items.[${indexProduct}].qty`}
          control={control}
          defaultValue={""}
          render={({ field: { onChange, value, ref } }) => (
            <InputTextField
              value={value}
              inputRef={ref}
              disabled={detailsView}
              handleChange={onChange}
              inputComponent={CustomStock}
              placeholder="Insert qty"
              helperText={errors?.items?.[indexProduct]?.qty?.message}
            />
          )}
        />
      </div>
      <div>
        <InputTextField
          value={bundle?.total_stock}
          inputComponent={CustomStock}
          disabled
        />
      </div>
    </div>
  );
};

export default BundleDetailsWithoutVariant;
