import React, { memo } from "react";
import { Stack } from "@mui/material";
import Label from "../../../components/input/LabelInput";
import { Controller, useFormContext } from "react-hook-form";
import SwitchInput from "../../../components/Switch";
import Typography from "@mui/material/Typography";

function FeaturedProducts() {
  const { control, setValue } = useFormContext();

  return (
    <Controller
      name="is_show_featured_products"
      control={control}
      render={({ field }) => (
        <>
          <Label
            htmlFor="featuredProduct"
            value="*Featured Product"
            tooltip
            tooltipText="Your product will be show as a Featured Product in your Homepage"
          />
          <Stack direction="row" spacing={2} alignItems="center">
            <SwitchInput
              {...field}
              checked={field.value}
              onChange={(e) => {
                field.onChange(e);
                setValue(
                  "patchValues.is_show_featured_products",
                  e.target.checked
                );
              }}
            />
            <Typography fontFamily={"Poppins"}>
              <b>{field.value ? "Featured" : "Unfeatured"}</b>
            </Typography>
          </Stack>
        </>
      )}
    />
  );
}

export default memo(FeaturedProducts);
