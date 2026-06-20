// React
import { useEffect } from "react";
import { Controller, useFormContext } from "react-hook-form";

// Components
import InputTextField from "../../../../../../components/form/InputTextField/InputTextField";
import DateTime from "../../../../../../components/form/DateTime/DateTime";
import BlueCheckBox from "../../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";

// MUI
import { Grid } from "@mui/material";

// Styles
import classes from "../AddBundle.module.scss";

const BundleOverview = () => {
  const {
    control,
    watch,
    clearErrors,
    formState: { errors },
  } = useFormContext();

  const filterOnlyNumber = (value) => {
    return value.replace(/[^0-9]/g, "");
  };

  useEffect(() => {
    if (watch("quotaPerCheckoutActive") === true)
      clearErrors("quotaPerCheckout");
  }, [watch("quotaPerCheckoutActive")]);

  return (
    <div>
      <Grid container rowSpacing={1} columnSpacing={5}>
        <Grid item md={12} xs={12}>
          <h5>Bundle Name</h5>
          <Controller
            name="name"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <InputTextField
                value={value || ""}
                inputRef={ref}
                handleChange={onChange}
                placeholder="Insert bundle name"
                helperText={errors?.name?.message}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <h5>Start Date</h5>
          <Controller
            name="startDate"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <DateTime
                value={value || null}
                onChange={onChange}
                inputRef={ref}
                minDate={new Date()}
                disablePast
              />
            )}
          />
          <p className={classes.errorText}>{errors?.startDate?.message}</p>
        </Grid>
        <Grid item xs={12} md={6}>
          <h5>End Date</h5>
          <Controller
            name="endDate"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <DateTime
                value={value || null}
                onChange={onChange}
                inputRef={ref}
                minDate={watch("startDate") || new Date()}
                disablePast
              />
            )}
          />
          <p className={classes.errorText}>{errors?.endDate?.message}</p>
        </Grid>
        <Grid item xs={12} md={6}>
          <h5>Quota</h5>
          <Controller
            name="totalQuota"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <InputTextField
                value={value || ""}
                inputRef={ref}
                handleChange={(e) => onChange(filterOnlyNumber(e.target.value))}
                placeholder="Insert bundle quota"
                helperText={errors?.totalQuota?.message}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <h5>Bundle limit per checkout</h5>
          <Controller
            name="quotaPerCheckout"
            control={control}
            render={({ field: { onChange, value, ref } }) => (
              <InputTextField
                value={value || ""}
                inputRef={ref}
                handleChange={(e) => onChange(filterOnlyNumber(e.target.value))}
                placeholder="Insert bundle quota per checkout"
                helperText={errors?.quotaPerCheckout?.message}
                disabled={watch("quotaPerCheckoutActive")}
              />
            )}
          />
          <div className={classes.noLimit}>
            <Controller
              name="quotaPerCheckoutActive"
              control={control}
              render={({ field: { onChange, value } }) => (
                <BlueCheckBox
                  value={value}
                  onChange={onChange}
                  id="no-limit-checkbox"
                />
              )}
            />
            <p className={classes.errorText}>
              {errors?.quotaPerCheckoutActive?.message}
            </p>
            <label htmlFor="no-limit-checkbox">No Limit</label>
          </div>
        </Grid>
      </Grid>
    </div>
  );
};

export default BundleOverview;
