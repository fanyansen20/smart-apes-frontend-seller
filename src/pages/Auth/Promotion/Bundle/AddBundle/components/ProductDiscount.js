// React
import { useState, forwardRef, Fragment } from "react";
import { useFormContext } from "react-hook-form";
import { NumericFormat } from "react-number-format";

// Styles
import classes from "../AddBundle.module.scss";

// MUI
import { Button, Tooltip } from "@mui/material";

// Components
import BundleDetailsWithoutVariant from "../../BundleDetails/components/BundleDetailsWithoutVariant";
import BundleDetailsWithVariant from "../../BundleDetails/components/BundleDetailsWithVariant";
import BlueCheckBox from "../../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";
import { CustomPrice, CustomStock } from "../../BundleDetails/BundleDetails";
import InputTextField from "../../../../Settings/components/Form/InputTextField/InputTextField";

const DiscountInput = forwardRef(function NumericFormatCustom(props, ref) {
  const { onChange, ...other } = props;

  return (
    <NumericFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      isAllowed={(values) => {
        const { floatValue } = values;
        return !floatValue || floatValue <= 100;
      }}
      thousandSeparator
      valueIsNumericString
      decimalScale={2}
      fixedDecimalScale
      prefix={props.placeholder}
      allowNegative={false}
    />
  );
});

const ProductDiscount = ({ selectedProducts, setSelectedProducts }) => {
  const [checkedProducts, setCheckedProducts] = useState([]);
  const [massPrice, setMassPrice] = useState();
  const [massDiscount, setMassDiscount] = useState();
  const [massQty, setMassQty] = useState();
  const { setValue, getValues, register, unregister, resetField } =
    useFormContext();
  const getSelectedProducts = () => {
    return selectedProducts.map((product) => ({ ...product, quantity: 0 }));
  };

  const handleAllProductCheckbox = (e) => {
    if (e.target.checked) {
      const allProductIds = selectedProducts.map((product) => product.id);
      setCheckedProducts(allProductIds);
    } else {
      setCheckedProducts([]);
    }
  };

  const handleProductCheckbox = (e, productId) => {
    if (e.target.checked) {
      const _checkedProducts = [...checkedProducts, productId];
      setCheckedProducts(_checkedProducts);
    } else {
      const _checkedProducts = checkedProducts.filter((id) => id !== productId);
      setCheckedProducts(_checkedProducts);
    }
  };

  const handleChangeMassPrice = (e) => {
    setMassPrice(e.target.value);
    setMassDiscount(null);
  };

  const handleChangeMassDiscount = (e) => {
    setMassDiscount(e.target.value);
    setMassPrice(null);
  };

  const formFieldSetter = ({ field, value, productIndex, variantIndex }) => {
    if (value) {
      if (field === "qty") {
        setValue(`items.[${productIndex}].qty`, value, {
          shouldValidate: true,
        });
      } else {
        setValue(
          `items.[${productIndex}].variantDetails.[${variantIndex}].${field}`,
          value,
          {
            shouldValidate: true,
          }
        );
      }
    }
  };

  const getDiscountValue = (
    targetPrice,
    basePrice,
    productIndex,
    variantIndex
  ) => {
    const currentDiscount = getValues(
      `items.[${productIndex}].variantDetails.[${variantIndex}].discountPercentage`
    );

    if (currentDiscount && !targetPrice) return parseFloat(currentDiscount);
    if (!targetPrice) return null;

    const percentage =
      (parseFloat(targetPrice || 0) / parseFloat(basePrice)) * 100;
    const discountPercentage = 100 - percentage;
    return discountPercentage === 0 ? "0" : discountPercentage;
  };

  const getPriceValue = (
    targetDiscount,
    basePrice,
    productIndex,
    variantIndex
  ) => {
    const currentPrice = getValues(
      `items.[${productIndex}].variantDetails.[${variantIndex}].discountFinalPrice`
    );

    if (currentPrice && !targetDiscount) return parseFloat(currentPrice);
    if (!targetDiscount) return null;

    const price = parseFloat(basePrice);
    const discountedPrice =
      price - (parseFloat(targetDiscount || 0) / 100) * price;
    return discountedPrice;
  };

  const handleMassApply = () => {
    let productIndexes = [];

    checkedProducts?.forEach((id) => {
      const productIndex = selectedProducts
        .map((product) => product.id)
        .indexOf(id);
      productIndexes.push(productIndex);
    });

    if (productIndexes.length === 0) return;

    productIndexes.forEach((idx) => {
      if (selectedProducts?.[idx]?.selectedVariants?.length > 0) {
        selectedProducts?.[idx]?.selectedVariants?.forEach(
          (variant, indexVariant) => {
            formFieldSetter({
              field: "discountFinalPrice",
              value:
                massPrice ??
                getPriceValue(
                  massDiscount,
                  variant?.base_price?.$numberDecimal,
                  idx,
                  indexVariant
                ),
              productIndex: idx,
              variantIndex: indexVariant,
            });
            formFieldSetter({
              field: "discountPercentage",
              value:
                massDiscount ??
                getDiscountValue(
                  massPrice,
                  variant?.base_price?.$numberDecimal,
                  idx,
                  indexVariant
                ),
              productIndex: idx,
              variantIndex: indexVariant,
            });
            formFieldSetter({
              field: "qty",
              value: massQty,
              productIndex: idx,
              variantIndex: indexVariant,
            });
          }
        );
      } else {
        formFieldSetter({
          field: "discountFinalPrice",
          value:
            massPrice ??
            getPriceValue(
              massDiscount,
              selectedProducts?.[idx]?.selectedVariants?.[0]?.base_price
                ?.$numberDecimal,
              idx,
              0
            ),
          productIndex: idx,
          variantIndex: 0,
        });
        formFieldSetter({
          field: "discountPercentage",
          value:
            massDiscount ??
            getDiscountValue(
              massPrice,
              selectedProducts?.[idx]?.selectedVariants?.[0]?.base_price
                ?.$numberDecimal,
              idx,
              0
            ),
          productIndex: idx,
          variantIndex: 0,
        });
        formFieldSetter({
          field: "qty",
          value: massQty,
          productIndex: idx,
          variantIndex: 0,
        });
      }
    });
  };

  const handleMassRemove = () => {
    // Return if no checked products
    if (checkedProducts.length === 0) return;

    // Get values from react hook form state
    const formData = getValues();

    // Remove checked products from selected products
    const newSelectedProducts = [...selectedProducts].filter(
      (product) => !checkedProducts.includes(product?.id)
    );

    // Get index of checked products
    let indexToRemove = [];
    checkedProducts.forEach((productId) => {
      const indexSelected = selectedProducts
        .map((item) => item.id)
        .indexOf(productId);

      if (indexSelected !== -1) indexToRemove.push(indexSelected);
    });

    // Remove checked products from react hook form state
    const newFormData = formData?.items?.filter(
      (_product, index) => !indexToRemove.includes(index)
    );

    unregister("items");

    // Apply new form data to react hook form state
    newFormData.forEach((formItem, productIdx) => {
      register(`items.[${productIdx}].qty`);
      resetField(`items.[${productIdx}].qty`, {
        defaultValue: formItem?.qty,
      });

      formItem?.variantDetails?.forEach((variant, variantIdx) => {
        register(
          `items.[${productIdx}].variantDetails.[${variantIdx}].basePrice`
        );
        resetField(
          `items.[${productIdx}].variantDetails.[${variantIdx}].basePrice`,
          {
            defaultValue: variant?.basePrice,
          }
        );
        register(
          `items.[${productIdx}].variantDetails.[${variantIdx}].discountFinalPrice`
        );
        resetField(
          `items.[${productIdx}].variantDetails.[${variantIdx}].discountFinalPrice`,
          {
            defaultValue: variant?.discountFinalPrice,
          }
        );
        register(
          `items.[${productIdx}].variantDetails.[${variantIdx}].discountPercentage`
        );
        resetField(
          `items.[${productIdx}].variantDetails.[${variantIdx}].discountPercentage`,
          {
            defaultValue: variant?.discountPercentage,
          }
        );
      });
    });

    setSelectedProducts(newSelectedProducts);
    setCheckedProducts([]);
  };

  return (
    <section className={classes.productContainer}>
      {checkedProducts?.length > 0 && (
        <div className={classes.massAction}>
          <div className={classes.massFields}>
            <div className={classes.checkbox}>
              <BlueCheckBox
                checked={
                  checkedProducts?.length === selectedProducts?.length || false
                }
                onChange={handleAllProductCheckbox}
              />
            </div>
            <p>{checkedProducts?.length} Products Selected</p>
            <Tooltip
              title={
                massDiscount && "Cannot be used at the same time with discount"
              }
              arrow
            >
              <div className={classes.inputField}>
                <p>Discount Price</p>
                <InputTextField
                  value={massPrice}
                  handleChange={handleChangeMassPrice}
                  inputComponent={CustomPrice}
                  placeholder="S$"
                  disabled={Boolean(massDiscount)}
                />
              </div>
            </Tooltip>
            <Tooltip
              title={massPrice && "Cannot be used at the same time with price"}
              arrow
            >
              <div className={classes.inputField}>
                <p>% Discount</p>
                <InputTextField
                  value={massDiscount}
                  handleChange={handleChangeMassDiscount}
                  inputComponent={DiscountInput}
                  disabled={Boolean(massPrice)}
                />
              </div>
            </Tooltip>
            <div className={classes.inputField}>
              <p>Qty</p>
              <InputTextField
                value={massQty}
                handleChange={(e) => setMassQty(e.target.value)}
                inputComponent={CustomStock}
              />
            </div>
            <Button
              onClick={handleMassApply}
              disabled={!(massPrice || massDiscount || massQty)}
              size="small"
            >
              Apply to All
            </Button>
          </div>
          {!checkedProducts?.includes(selectedProducts?.[0]?.id) && (
            <Button onClick={handleMassRemove} size="small">
              Remove Product
            </Button>
          )}
        </div>
      )}

      <div className={classes.discountHeader}>
        <div>
          <BlueCheckBox
            checked={
              checkedProducts?.length === selectedProducts?.length || false
            }
            onChange={handleAllProductCheckbox}
          />
          <p>Product Name</p>
        </div>
        <p>Price</p>
        <p>Discount Price</p>
        <p>% Discount</p>
        <p>Quantity</p>
        <p>Stock</p>
      </div>
      <div className={classes.productItemDiscount}>
        {getSelectedProducts()?.map((bundle, index) => {
          if (bundle?.variant_details?.length > 1) {
            return (
              <Fragment key={index}>
                <div className={classes.bundleVariantItem}>
                  <BundleDetailsWithVariant
                    bundle={bundle}
                    indexProduct={index}
                    checkedProducts={checkedProducts}
                    selectedProducts={selectedProducts}
                    handleProductCheckbox={handleProductCheckbox}
                    displayCheckbox
                  />
                </div>
                <hr />
              </Fragment>
            );
          } else {
            return (
              <Fragment key={index}>
                <BundleDetailsWithoutVariant
                  bundle={bundle}
                  indexProduct={index}
                  checkedProducts={checkedProducts}
                  handleProductCheckbox={handleProductCheckbox}
                  displayCheckbox
                />
                <hr />
              </Fragment>
            );
          }
        })}
      </div>
    </section>
  );
};

export default ProductDiscount;
