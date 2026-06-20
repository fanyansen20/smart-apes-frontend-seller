import React, { memo, useState } from "react";
import { Grid } from "@mui/material";
import TextField from "../../../components/input/TextField";
import Label from "../../../components/input/LabelInput";
import { Controller, useFormContext } from "react-hook-form";
import { useParams } from "react-router-dom";

function WeightAndDelivery(props) {
  const { data, setData } = props;
  const [allData] = useState({ ...data });
  const {
    productWeight,
    productVolume,
    custom_delivery_service_ids,
    deliveryType,
  } = allData;
  const {
    formState: { errors },
    control,
    setValue,
    watch,
    getValues,
  } = useFormContext();
  const { productAction, productId } = useParams();
  const variant_details = watch("variant_details");
  const { variantList } = getValues();

  const handleBlur = (e) => {
    const currentTarget = e.currentTarget;

    // Check the newly focused element in the next tick of the event loop
    setTimeout(() => {
      // Check if the new activeElement is a child of the original container
      if (!currentTarget.contains(document.activeElement)) {
        // You can invoke a callback or add custom logic here
        setData("allWeightData", {
          productWeight,
          productVolume,
          custom_delivery_service_ids,
          deliveryType,
        });
      }
    }, 0);
  };

  const errorFieldKeys =
    errors?.variant_details?.[0]?.dimension &&
    Object.keys(errors?.variant_details?.[0]?.dimension);

  return (
    <Grid container rowSpacing={2} tabIndex={1} onBlur={handleBlur}>
      <Grid item md="5">
        <Controller
          name="variant_details.0.weight.value"
          control={control}
          render={({ field: { onChange, onBlur } }) => (
            <TextField
              fullWidth
              type="number"
              primary
              label="*Product Weight"
              allowNegative={false}
              value={variant_details[0]?.weight?.value}
              placeholder="Insert your Product Weight"
              textRight="GRAM"
              onKeyDown={(e) => e.key === "." && e.preventDefault()}
              onChange={(e) => {
                onChange(e);
                if (productId && productAction === "edit") {
                  setValue("patchValues.variantList", variantList);
                  setValue(
                    "patchValues.variant_details.0.weight.value",
                    e.target.value
                  );
                  setValue("patchValues.variant_details.0.weight.unit", "GR");
                  setValue(
                    "patchValues.variant_details.0._id",
                    variant_details[0]._id
                  );
                }
              }}
              onBlur={onBlur}
              error={Boolean(
                errors?.variant_details &&
                  errors?.variant_details[0]?.weight?.value
              )}
              helperText={
                errors?.variant_details &&
                errors?.variant_details[0]?.weight?.value?.message
              }
            />
          )}
        />
      </Grid>
      <Grid item md="12">
        <Grid container columnSpacing={2}>
          <Grid item md="12">
            <Label htmlFor="productVolume" value="*Product Volume" />
          </Grid>
          <Grid item md="4">
            <Controller
              name="variant_details.0.dimension.length"
              control={control}
              render={({ field: { onChange, onBlur } }) => (
                <TextField
                  fullWidth
                  type="number"
                  primary
                  id="productVolume"
                  placeholder="Length"
                  textRight="MM"
                  allowNegative={false}
                  onKeyDown={(e) => e.key === "." && e.preventDefault()}
                  value={variant_details[0]?.dimension?.length}
                  onChange={(e) => {
                    onChange(e);
                    errorFieldKeys?.forEach((field) => {
                      setValue(
                        `variant_details.0.dimension.${field}`,
                        variant_details?.[0]?.dimension?.[field],
                        { shouldValidate: true }
                      );
                    });
                    if (productId && productAction === "edit") {
                      setValue("patchValues.variantList", variantList);
                      setValue("patchValues.variant_details.0.dimension", {
                        ...variant_details[0]?.dimension,
                        length: e.target.value,
                        unit: "MM",
                      });
                      setValue(
                        "patchValues.variant_details.0._id",
                        variant_details[0]._id
                      );
                    }
                  }}
                  onBlur={onBlur}
                  error={Boolean(
                    errors?.variant_details &&
                      errors?.variant_details[0]?.dimension?.length
                  )}
                  helperText={
                    errors?.variant_details &&
                    errors?.variant_details[0]?.dimension?.length?.message
                  }
                />
              )}
            />
          </Grid>
          <Grid item md="4">
            <Controller
              name="variant_details.0.dimension.width"
              control={control}
              render={({ field: { onChange, onBlur } }) => (
                <TextField
                  fullWidth
                  type="number"
                  primary
                  id="productVolume"
                  placeholder="Width"
                  textRight="MM"
                  allowNegative={false}
                  onKeyDown={(e) => e.key === "." && e.preventDefault()}
                  value={variant_details[0]?.dimension?.width}
                  onChange={(e) => {
                    onChange(e);
                    errorFieldKeys?.forEach((field) => {
                      setValue(
                        `variant_details.0.dimension.${field}`,
                        variant_details?.[0]?.dimension?.[field],
                        { shouldValidate: true }
                      );
                    });
                    if (productId && productAction === "edit") {
                      setValue("patchValues.variantList", variantList);
                      setValue("patchValues.variant_details.0.dimension", {
                        ...variant_details[0]?.dimension,
                        width: e.target.value,
                        unit: "MM",
                      });
                      setValue(
                        "patchValues.variant_details.0._id",
                        variant_details[0]._id
                      );
                    }
                  }}
                  onBlur={onBlur}
                  error={Boolean(
                    errors?.variant_details &&
                      errors?.variant_details[0]?.dimension?.width
                  )}
                  helperText={
                    errors?.variant_details &&
                    errors?.variant_details[0]?.dimension?.width?.message
                  }
                />
              )}
            />
          </Grid>
          <Grid item md="4">
            <Controller
              name="variant_details.0.dimension.height"
              control={control}
              render={({ field: { onChange, onBlur } }) => (
                <TextField
                  fullWidth
                  type="number"
                  primary
                  id="productVolume"
                  placeholder="Height"
                  textRight="MM"
                  allowNegative={false}
                  value={variant_details[0]?.dimension?.height}
                  onChange={(e) => {
                    onChange(e);
                    errorFieldKeys?.forEach((field) => {
                      setValue(
                        `variant_details.0.dimension.${field}`,
                        variant_details?.[0]?.dimension?.[field],
                        { shouldValidate: true }
                      );
                    });
                    if (productId && productAction === "edit") {
                      setValue("patchValues.variantList", variantList);
                      setValue("patchValues.variant_details.0.dimension", {
                        ...variant_details[0]?.dimension,
                        height: e.target.value,
                        unit: "MM",
                      });
                      setValue(
                        "patchValues.variant_details.0._id",
                        variant_details[0]._id
                      );
                    }
                  }}
                  onBlur={onBlur}
                  onKeyDown={(e) => e.key === "." && e.preventDefault()}
                  error={Boolean(
                    errors?.variant_details &&
                      errors?.variant_details[0]?.dimension?.height
                  )}
                  helperText={
                    errors?.variant_details &&
                    errors?.variant_details[0]?.dimension?.height?.message
                  }
                />
              )}
            />
          </Grid>
        </Grid>
      </Grid>
      <Grid item md="12"></Grid>
    </Grid>
  );
}

export default memo(WeightAndDelivery);
