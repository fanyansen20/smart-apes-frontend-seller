import React, { memo, useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { Grid, Stack, Tooltip, Typography } from "@mui/material";
import TextField from "../../../components/input/TextField";
import SwitchInput from "../../../components/Switch";
import Label from "../../../components/input/LabelInput";
import PrimaryButton from "../../../components/buttons/PrimaryButton";
import AddVariant from "./AddVariant";
// import AddWholesale from "./AddWholesale";
import { Controller, useFormContext } from "react-hook-form";
import { generateVariantList, createData } from "../services";
import { initVariantList } from "../initialValues";
import {
  getDiscountPriceWarningMsg,
  getDiscountStatusWarningMsg,
  getPriceWarningMsg,
} from "../../../utils/productForm";

const selectItems = [
  {
    label: "Limited",
    value: "LIMITED",
  },
  {
    label: "Unlimited",
    value: "UNLIMITED",
  },
  {
    label: "Empty",
    value: "EMPTY",
  },
];

const selectItemsLabel = selectItems.map((item) => item.label);

function StockAndPrice(props) {
  const { data, setData } = props;
  const {
    formState: { errors },
    control,
    setValue,
    trigger,
    getValues,
    watch,
  } = useFormContext();
  const { variantList, title } = getValues();
  const [allData] = useState({ ...data });
  const { productAction, productId } = useParams();
  const { data: dataProductById, status: statusGetDataProductById } =
    useSelector((state) => state.getProductById);
  const { variant_details, showAddWholesale } = allData;
  const showAddVariant = watch("showAddVariant");

  const [productStatus] = useState(variant_details[0].is_enabled);
  const handleBlur = (e) => {
    const currentTarget = e.currentTarget;

    // Check the newly focused element in the next tick of the event loop
    setTimeout(() => {
      // Check if the new activeElement is a child of the original container
      if (
        !currentTarget.contains(document.activeElement) &&
        !selectItemsLabel.includes(document.activeElement.getAttribute("name"))
      ) {
        // You can invoke a callback or add custom logic here
        setData("variant_details", [
          {
            ...variant_details[0],
            is_enabled: productStatus,
          },
        ]);
      }
    }, 0);
  };

  const setManageProductExistValues = () => {
    if (
      Object.keys(dataProductById).length > 0 &&
      productId &&
      dataProductById?.id === productId &&
      productAction === "edit"
    ) {
      const { variant_details, total_stock, variant_setups, status } =
        dataProductById;
      setValue("status", status);
      if (variant_setups?.length > 0 && variantList.length === 0) {
        setValue("showAddVariant", true);
        const rowsVariantData = variant_setups?.map((setup, setupIdx) => ({
          label: `Variant ${setupIdx + 1}`,
          variantType: setup?.name,
          variantValue: setup?.options,
        }));

        const resultGeneratedVariantList = generateVariantList(
          rowsVariantData,
          variantList
        );

        const variantListByProductId = resultGeneratedVariantList.map(
          (item) => {
            const details = variant_details
              .filter(
                (detailValue) =>
                  detailValue.variant_combo[0].value === item.firstVariant
              )
              .map((detailValue) => {
                const {
                  is_enabled,
                  is_main,
                  min_order,
                  base_price,
                  product_availability,
                  sku,
                  stock,
                  variant_combo,
                  image_url,
                  id,
                  discount,
                } = detailValue;

                const checkSecondVariant =
                  variant_combo.length > 1
                    ? {
                        secondVariant: variant_combo[1]?.value,
                      }
                    : {};

                return {
                  ...checkSecondVariant,
                  base_price,
                  stock,
                  discount: {
                    status: discount.status,
                    final_price: discount.final_price,
                  },
                  sku,
                  is_enabled,
                  is_main,
                  min_order,
                  product_availability,
                  image_url,
                  _id: id || null,
                };
              });

            return {
              ...item,
              productVariantImg: details[0]?.image_url,
              details,
            };
          }
        );

        setValue("rowsVariant", rowsVariantData);
        setValue("variantList", variantListByProductId, {
          shouldValidate: true,
        });
      }
      if (!showAddVariant && variant_setups?.length === 0) {
        setValue("variant_details.0.stock", total_stock, {
          shouldValidate: true,
        });
      }
    }
  };

  const actionAddVariant = () => {
    setValue("showAddVariant", true);
    setValue("rowsVariant", [createData("Variant 1", "", [])]);
    setValue("variantList", initVariantList);
  };

  useEffect(() => {
    if (
      !title &&
      dataProductById?.id === productId &&
      statusGetDataProductById === "succeeded"
    ) {
      setManageProductExistValues();
    }
  }, []);

  const removeDiscountPriceError = () => {
    setValue("variant_details.0.discount.final_price", 0.01, {
      shouldValidate: true,
    });
    if (productAction === "edit") {
      setValue("patchValues.variant_details.0.discount.final_price", 0.01, {
        shouldValidate: true,
      });
    }
  };

  const tooltipsPriceProps = {
    arrow: true,
    placement: "top",
    PopperProps: {
      sx: {
        display: dataProductById?.has_active_bundle ? "block" : "none",
        marginBottom: "-30px !important",
      },
    },
  };

  return (
    <>
      {showAddVariant && (
        <AddVariant
          data={data}
          setData={setData}
          selectItemsLabel={selectItemsLabel}
          removeAddVariant={() => setValue("showAddVariant", false)}
          showAddWholesale={showAddWholesale}
          // removeAddWholesale={() => setData("showAddWholesale", false)}
        />
      )}
      {!showAddVariant && (
        <Grid
          container
          rowSpacing={3}
          columnSpacing={2}
          tabIndex={1}
          onBlur={handleBlur}
        >
          <Grid item md="12">
            <Label htmlFor="variant_details" value="Variant" optional />
            <PrimaryButton
              variant="outlined"
              onClick={actionAddVariant}
              dashedBorder
            >
              Add Variant
            </PrimaryButton>
          </Grid>
          <Grid item md="12">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <>
                  <Label htmlFor="productStatus" value="*Product Status" />
                  <Stack direction="row" spacing={2} alignItems="center">
                    <SwitchInput
                      {...field}
                      onChange={(e) => {
                        const customEvent = {
                          target: {
                            value:
                              e.target.value === "ACTIVE"
                                ? "INACTIVE"
                                : "ACTIVE",
                          },
                        };

                        field.onChange(customEvent);
                        if (productId && productAction === "edit") {
                          setValue(
                            "patchValues.status",
                            customEvent.target.value
                          );
                        }
                      }}
                      checked={field.value === "ACTIVE"}
                    />
                    <Typography fontFamily={"Poppins"}>
                      <b>{field.value === "ACTIVE" ? "Active" : "Inactive"}</b>
                    </Typography>
                  </Stack>
                </>
              )}
            />
          </Grid>
          <Grid item md="12">
            <Controller
              name="variant_details.0.min_order"
              control={control}
              render={({ field: { onChange, value, onBlur, ref } }) => (
                <TextField
                  fullWidth
                  inputRef={ref}
                  type="number"
                  allowNegative={false}
                  label="*Minimum Order"
                  value={value}
                  placeholder="Input your minimal order"
                  onChange={(e) => {
                    onChange(e);
                    if (productId && productAction === "edit") {
                      setValue(
                        "patchValues.variant_details.0.min_order",
                        e.target.value
                      );
                      setValue(
                        "patchValues.variant_details.0._id",
                        getValues().variant_details[0]._id
                      );
                    }
                  }}
                  onBlur={onBlur}
                  error={Boolean(
                    errors?.variant_details &&
                      errors?.variant_details[0]?.min_order
                  )}
                  helperText={
                    errors?.variant_details &&
                    errors?.variant_details[0]?.min_order?.message
                  }
                />
              )}
            />
          </Grid>
          <Grid item md="6">
            <Tooltip
              {...tooltipsPriceProps}
              title={getPriceWarningMsg({
                isBundle: dataProductById?.has_active_bundle,
              })}
            >
              <div>
                <Controller
                  name="variant_details.0.base_price"
                  control={control}
                  render={({ field: { onChange, value, onBlur, ref } }) => (
                    <TextField
                      inputRef={ref}
                      name="number"
                      fullWidth
                      type="number"
                      label="*Price"
                      value={value}
                      decimalScale={2}
                      allowNegative={false}
                      thousandSeparator=","
                      placeholder="Input your product Price"
                      disabled={dataProductById?.has_active_bundle}
                      onChange={(e) => {
                        const customEvent = {
                          ...e,
                          target: {
                            ...e.target,
                            value:
                              e.target.value &&
                              Number(e.target.value.replace(/,/g, "")),
                          },
                        };

                        onChange(customEvent);
                        if (watch("variant_details.0.discount.final_price")) {
                          setValue(
                            "variant_details.0.discount.final_price",
                            watch("variant_details.0.discount.final_price"),
                            { shouldValidate: true }
                          );
                        }
                        if (productId && productAction === "edit") {
                          setValue(
                            "patchValues.variant_details.0.base_price",
                            customEvent.target.value
                          );
                          setValue(
                            "patchValues.variant_details.0._id",
                            getValues().variant_details[0]._id
                          );
                        }
                      }}
                      onBlur={onBlur}
                      error={Boolean(
                        errors?.variant_details &&
                          errors?.variant_details[0]?.base_price
                      )}
                      helperText={
                        errors?.variant_details &&
                        errors?.variant_details[0]?.base_price?.message
                      }
                    />
                  )}
                />
              </div>
            </Tooltip>
            {/* <Grid container columnSpacing={3}>
              <Grid item md="6">
                <Controller
                  name="variant_details.0.base_price"
                  control={control}
                  render={({ field: { onChange, value, onBlur } }) => (
                    <TextField
                      name="number"
                      fullWidth
                      type="number"
                      label="*Price"
                      value={value}
                      thousandSeparator=","
                      placeholder="Input your product base_price"
                      onChange={(e) => {
                        const customEvent = {
                          ...e,
                          target: {
                            ...e.target,
                            value:
                              e.target.value &&
                              Number(e.target.value.replace(/,/g, "")),
                          },
                        };

                        onChange(customEvent);
                      }}
                      onBlur={onBlur}
                      error={Boolean(
                        errors?.variant_details &&
                          errors?.variant_details[0]?.base_price
                      )}
                      helperText={
                        errors?.variant_details &&
                        errors?.variant_details[0]?.base_price?.message
                      }
                    />
                  )}
                />
              </Grid>
              {!showAddWholesale && (
                <Grid item md="5">
                  <Label
                    htmlFor="wholesalePrice"
                    value="*Wholesale Price"
                    optional
                  />
                  <PrimaryButton variant="outlined" dashedBorder>
                    Add Wholesale
                  </PrimaryButton>
                </Grid>
              )}
            </Grid> */}
          </Grid>
          <Grid item md="5">
            <Tooltip
              {...tooltipsPriceProps}
              title={getDiscountPriceWarningMsg({
                isBundle: dataProductById?.has_active_bundle,
              })}
            >
              <div>
                <Controller
                  name="variant_details.0.discount.final_price"
                  control={control}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      {...field}
                      type="number"
                      decimalScale={2}
                      label="Add Discount"
                      thousandSeparator=","
                      placeholder="Discount Price"
                      error={Boolean(error)}
                      helperText={error?.message}
                      onChange={(e) => {
                        const customEvent = {
                          ...e,
                          target: {
                            ...e.target,
                            value:
                              e.target.value &&
                              Number(e.target.value.replace(/,/g, "")),
                          },
                        };
                        field.onChange(customEvent);
                        if (productId && productAction === "edit") {
                          setValue(
                            "patchValues.variant_details.0.discount.status",
                            watch("variant_details.0.discount.status")
                          );
                          setValue(
                            "patchValues.variant_details.0.discount.final_price",
                            e.target.value &&
                              Number(e.target.value.replace(/,/g, ""))
                          );
                          setValue(
                            "patchValues.variant_details.0._id",
                            watch("variant_details.0.id")
                          );
                        }
                      }}
                      disabled={
                        watch("variant_details.0.discount.status") ===
                          "INACTIVE" || dataProductById?.has_active_bundle
                      }
                    />
                  )}
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item md="1">
            <Tooltip
              {...tooltipsPriceProps}
              title={getDiscountStatusWarningMsg({
                isBundle: dataProductById?.has_active_bundle,
              })}
              PopperProps={{
                sx: {
                  display: dataProductById?.has_active_bundle
                    ? "block"
                    : "none",
                },
              }}
            >
              <div>
                <Controller
                  name="variant_details.0.discount.status"
                  control={control}
                  render={({ field }) => (
                    <SwitchInput
                      {...field}
                      sx={{ marginTop: "35px" }}
                      onChange={(e) => {
                        setValue(
                          "variant_details.0.discount.status",
                          e.target.value === "INACTIVE" ? "ACTIVE" : "INACTIVE",
                          { shouldValidate: true }
                        );
                        // if (e.target.value === "ACTIVE") {
                        //   setValue("variant_details.0.discount.final_price", "", {
                        //     shouldValidate: true,
                        //   });
                        // }
                        removeDiscountPriceError();

                        if (productId && productAction === "edit") {
                          setValue(
                            "patchValues.variant_details.0.discount.status",
                            e.target.value === "INACTIVE"
                              ? "ACTIVE"
                              : "INACTIVE",
                            { shouldValidate: true }
                          );
                          setValue(
                            "patchValues.variant_details.0.discount.final_price",
                            watch("variant_details.0.discount.final_price"),
                            { shouldValidate: true }
                          );
                          setValue(
                            "patchValues.variant_details.0._id",
                            watch("variant_details.0._id"),
                            { shouldValidate: true }
                          );
                        }
                      }}
                      checked={field.value === "ACTIVE"}
                      disabled={dataProductById?.has_active_bundle}
                    />
                  )}
                />
              </div>
            </Tooltip>
          </Grid>
          <Grid item md="12">
            <Controller
              name="variant_details.0.stock"
              control={control}
              render={({ field: { onChange, value, onBlur, ref } }) => (
                <TextField
                  inputRef={ref}
                  fullWidth
                  type="number"
                  label="*Product Stock"
                  value={value}
                  allowNegative={false}
                  placeholder="Input your Product Stock"
                  onChange={(e) => {
                    onChange(e);
                    setValue(
                      "variant_details.0.product_availability",
                      e.target.value > 0 ? "LIMITED" : "EMPTY",
                      { shouldValidate: true }
                    );
                    if (productId && productAction === "edit") {
                      setValue(
                        "patchValues.variant_details.0.stock",
                        e.target.value
                      );
                      setValue(
                        "patchValues.variant_details.0.product_availability",
                        e.target.value > 0 ? "LIMITED" : "EMPTY",
                        { shouldValidate: true }
                      );
                      setValue(
                        "patchValues.variant_details.0._id",
                        getValues().variant_details[0]._id
                      );
                    }

                    trigger("variant_details.0.min_order");
                  }}
                  onBlur={onBlur}
                  error={Boolean(
                    errors?.variant_details && errors?.variant_details[0]?.stock
                  )}
                  helperText={
                    errors?.variant_details &&
                    errors?.variant_details[0]?.stock?.message
                  }
                />
              )}
            />
          </Grid>
          <Grid item md="12">
            <Controller
              name="variant_details.0.sku"
              control={control}
              render={({ field: { value, onBlur, ref } }) => (
                <TextField
                  fullWidth
                  inputRef={ref}
                  label="SKU Number (Stock Keeping Unit)"
                  value={value}
                  placeholder="Input your SKU Number"
                  onChange={(e) => {
                    setValue("variant_details.0.sku", e.target.value || null);
                    if (productId && productAction === "edit") {
                      setValue(
                        "patchValues.variant_details.0.sku",
                        e.target.value || null
                      );
                      setValue(
                        "patchValues.variant_details.0._id",
                        getValues().variant_details[0]._id
                      );
                    }
                  }}
                  onBlur={onBlur}
                  error={Boolean(
                    errors?.variant_details && errors?.variant_details[0]?.sku
                  )}
                  helperText={
                    errors?.variant_details &&
                    errors?.variant_details[0]?.sku?.message
                  }
                />
              )}
            />
          </Grid>
        </Grid>
      )}
    </>
  );
}

export default memo(StockAndPrice);
