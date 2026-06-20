// React
import { useState, useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";

// MUI
import { Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import InputTextField from "../../../../Settings/components/Form/InputTextField/InputTextField";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// Comp
import { CustomPrice, CustomStock } from "../BundleDetails";
import BlueCheckBox from "../../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";
import NoImage from "../../../../../../assets/images/no-image.svg";

// Styles
import classes from "./BundleDetailsWithVariant.module.scss";

const BundleDetailsWithVariant = ({
  bundle,
  indexProduct,
  displayCheckbox,
  checkedProducts,
  selectedProducts,
  handleProductCheckbox,
  detailsView = false,
}) => {
  // Manage accordion state
  const [isExpanded, setIsExpanded] = useState(false);
  const [productData, setProductData] = useState({
    quantity: bundle.quantity,
    variantDetails: [],
  });
  const handleExpandAccordion = (e, expanded) => {
    setIsExpanded(expanded);
  };

  const modifyVariant = (variants) => {
    return variants.map((variant, idxVariant) => ({
      id: variant?.id ?? variant?.variant_id,
      discountFinalPrice:
        variant?.discount?.final_price?.$numberDecimal ??
        variant?.discount_final_price,
      discountPercentage: variant?.discount_percent ?? 0,
      image_url: variant?.image_url ?? variant?.images?.image_url ?? null,
      title: variant?.title ?? variant?.variant_title,
      price:
        bundle?.variant_details?.[idxVariant]?.base_price?.$numberDecimal ??
        variant?.base_price,
      price_string: variant?.base_price_string ?? `S$${variant?.base_price}`,
      stock: variant?.stock,
    }));
  };

  const getBundleVariant = () => {
    if (!bundle?.selectedVariants?.length) {
      setProductData({
        ...bundle,
        variantDetails: modifyVariant(bundle.variant_details),
      });
    } else {
      setProductData({
        ...bundle,
        variantDetails: modifyVariant(bundle.selectedVariants),
      });
    }
  };

  useEffect(() => {
    getBundleVariant();
  }, [selectedProducts]);

  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext();

  const handleChangeDiscountPrice = (e, indexProduct, indexVariant) => {
    const value = e.target.value;
    const originalPrice =
      bundle?.selectedVariants?.[indexVariant]?.base_price?.$numberDecimal;
    const percentage = (parseFloat(value || 0) / originalPrice) * 100;
    const discountPercentage = 100 - percentage;

    if (parseFloat(value) > parseFloat(originalPrice)) {
      setValue(
        `items.[${indexProduct}].variantDetails.[${indexVariant}].discountPercentage`,
        100,
        {
          shouldValidate: true,
        }
      );
    } else {
      setValue(
        `items.[${indexProduct}].variantDetails.[${indexVariant}].discountPercentage`,
        discountPercentage,
        {
          shouldValidate: true,
        }
      );
    }
  };

  const handleChangeDiscountPercentage = (e, indexProduct, indexVariant) => {
    const value = e.target.value;
    const originalPrice =
      bundle?.selectedVariants?.[indexVariant]?.base_price?.$numberDecimal;
    const discountedPrice =
      originalPrice - (parseFloat(value || 0) / 100) * originalPrice;

    if (parseFloat(value) > parseFloat(100)) {
      setValue(
        `items.[${indexProduct}].variantDetails.[${indexVariant}].discountFinalPrice`,
        originalPrice,
        {
          shouldValidate: true,
        }
      );
    } else {
      setValue(
        `items.[${indexProduct}].variantDetails.[${indexVariant}].discountFinalPrice`,
        discountedPrice,
        {
          shouldValidate: true,
        }
      );
    }
  };

  const setDefaultValuePrice = () => {
    bundle?.selectedVariants?.map((variant, idxVariant) => {
      setValue(
        `items.[${indexProduct}].variantDetails.[${idxVariant}].basePrice`,
        variant?.base_price?.$numberDecimal
      );
    });
  };

  const setDisplayValues = () => {
    // Set state for variants
    const newProduct = {
      ...bundle,
      variantDetails: bundle.variant_details.map((variant) => ({
        ...variant,
        image_url: variant?.images?.image_url,
        title: variant?.variant_title,
        price_string: "S$" + variant?.base_price,
      })),
    };

    setProductData(newProduct);

    newProduct?.variantDetails?.map((variant, idxVariant) => {
      setValue(
        `items.[${indexProduct}].variantDetails.[${idxVariant}].discountFinalPrice`,
        variant?.discount_final_price
      );
      setValue(
        `items.[${indexProduct}].variantDetails.[${idxVariant}].discountPercentage`,
        variant?.discount_percent
      );
    });
    setValue(`items.[${indexProduct}].qty`, bundle?.qty);
  };

  useEffect(() => {
    if (!detailsView) {
      getBundleVariant();
      setDefaultValuePrice();
    } else {
      setDisplayValues();
    }
  }, []);

  return (
    <div className={classes.bundleVariantItem}>
      <div className={classes.product}>
        {displayCheckbox && (
          <BlueCheckBox
            checked={checkedProducts.includes(bundle?.id)}
            onChange={(e) => handleProductCheckbox(e, bundle?.id)}
          />
        )}
        <img src={bundle?.cover_image_url} alt="product" />
        <p>{bundle?.title}</p>
      </div>
      <div className={classes.gridCell}>{bundle?.price_range_string}</div>
      <div className={classes.gridCell}></div>
      <div className={classes.gridCell}></div>
      <div className={classes.gridCell}>
        <Controller
          name={`items.[${indexProduct}].qty`}
          control={control}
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
      <div className={classes.gridCell}></div>
      <div className={classes.expansion}>
        <Accordion
          expanded={isExpanded}
          elevation={0}
          //   disableGutters
          onChange={handleExpandAccordion}
          sx={{ border: "1px solid #bcc2ce", borderRadius: "8px" }}
        >
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <p className={classes.accordionTitle}>
              Product Variant ({productData?.variantDetails?.length || 0})
            </p>
          </AccordionSummary>
          <AccordionDetails sx={{ borderTop: "1px solid #E0E0E0" }}>
            <table>
              <tbody>
                {productData?.variantDetails?.map((variant, indexVariant) => (
                  <tr key={indexVariant}>
                    <td>
                      <div className={classes.productVariant}>
                        <img
                          className={classes.variantImage}
                          src={variant?.image_url ?? NoImage}
                          alt={variant?.title}
                          loading="lazy"
                        />
                        <p>{variant?.title}</p>
                      </div>
                    </td>
                    <td>{variant?.price_string}</td>
                    <td>
                      {/* Hidden input to get save base price */}
                      <div style={{ display: "none" }}>
                        <Controller
                          name={`items.[${indexProduct}].variantDetails.[${indexVariant}].basePrice`}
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
                        name={`items.[${indexProduct}].variantDetails.[${indexVariant}].discountFinalPrice`}
                        control={control}
                        render={({ field: { onChange, value, ref } }) => (
                          <InputTextField
                            value={value}
                            inputRef={ref}
                            disabled={detailsView}
                            handleChange={(e) => {
                              onChange(e);
                              handleChangeDiscountPrice(
                                e,
                                indexProduct,
                                indexVariant
                              );
                            }}
                            inputComponent={CustomPrice}
                            placeholder="S$"
                            helperText={
                              errors?.items?.[indexProduct]?.variantDetails?.[
                                indexVariant
                              ]?.discountFinalPrice?.message
                            }
                          />
                        )}
                      />
                    </td>
                    <td>
                      <Controller
                        name={`items.[${indexProduct}].variantDetails.[${indexVariant}].discountPercentage`}
                        control={control}
                        render={({ field: { onChange, value, ref } }) => (
                          <InputTextField
                            value={value}
                            inputRef={ref}
                            disabled={detailsView}
                            handleChange={(e) => {
                              onChange(e);
                              handleChangeDiscountPercentage(
                                e,
                                indexProduct,
                                indexVariant
                              );
                            }}
                            inputComponent={CustomPrice}
                            helperText={
                              errors?.items?.[indexProduct]?.variantDetails?.[
                                indexVariant
                              ]?.discountPercentage?.message
                            }
                          />
                        )}
                      />
                    </td>
                    <td></td>
                    <td>
                      <InputTextField
                        value={variant?.stock}
                        inputComponent={CustomStock}
                        disabled
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </AccordionDetails>
        </Accordion>
      </div>
    </div>
  );
};

export default BundleDetailsWithVariant;
