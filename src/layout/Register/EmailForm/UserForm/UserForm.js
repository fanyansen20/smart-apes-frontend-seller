//React
import React, { useState } from "react";
import { useFormContext } from "react-hook-form";

//Redux
import { useDispatch, useSelector } from "react-redux";

//Material UI
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  styled,
  InputAdornment,
  Stack,
} from "@mui/material";
// import IconButton from "@mui/material/IconButton";
// import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

//Password Strength Bar
import PasswordStrengthBar from "react-password-strength-bar";

//Components
import PasswordVisibilityIcon from "../../../../components/buttons/PasswordVisibility";

//CSS
import classes from "./UserForm.module.scss";
import {
  resetStatus,
  resetCurrentEmailState,
} from "../../../../store/checkEmail/checkEmailSlice";

const InputTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "#A5C5F5",
    },
    "&:hover fieldset": {
      borderColor: "#A5C5F5",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#1976d2",
    },
  },
});

const UserForm = (props) => {
  const {
    register,
    formState: { errors },
    setValue,
    getValues,
    trigger,
    reset,
  } = useFormContext();
  const dispatch = useDispatch();
  const { error: errorEmailCheck } = useSelector((state) => state.emailCheck);
  const { shop_user } = getValues();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const passwordVisibilityHandler = () => {
    setPasswordVisible(!passwordVisible);
  };

  const confirmPasswordVisibilityHandler = () => {
    setConfirmPasswordVisible(!confirmPasswordVisible);
  };

  const checkEmail = (value) => {
    if (!errors?.emailChecker) {
      setValue("emailChecker", value, {
        shouldValidate: true,
      });
    }
  };

  const resetEmail = () => {
    dispatch(resetStatus());
    setValue("emailChecker", null, { shouldValidate: true });
  };

  const checkFormValid = (e) => {
    e.preventDefault();

    const fieldsToCheck = [
      "shop_user.first_name",
      "shop_user.last_name",
      "shop_user.email",
      "shop_user.password",
      "confirmPassword",
    ];

    trigger(fieldsToCheck).then((res) => {
      if (res) onSubmit();
    });
  };

  const onSubmit = () => {
    checkEmail(shop_user.email);
    if (errorEmailCheck) return;

    const userFormErrorMessages = errors?.shop_user ?? {};
    const isOtherFormError =
      Object.keys(userFormErrorMessages).filter(
        (formLabel) => formLabel !== "phone_number"
      ).length > 0;
    const isFormCorrect = !(
      isOtherFormError ||
      errors?.emailChecker ||
      errors?.confirmPassword
    );

    if (isFormCorrect) {
      resetEmail();
      dispatch(resetCurrentEmailState());
      reset((data) => data, { keepValues: true });
      props.nextHandler();
    }
  };

  return (
    <Box
      className={classes.form}
      component="form"
      gap={4}
      onSubmit={checkFormValid}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        {/* <IconButton
          onClick={() => {
            props.prevHandler();
            resetEmail();
          }}
        >
          <ArrowBackIosNewIcon />
        </IconButton> */}
        <Typography className={classes.title}>Fill your Information</Typography>
      </Stack>
      <Box>
        <Grid container>
          <Grid item xs={6} sx={{ pr: 1 }}>
            <Typography className={classes.inputLabel}>*First Name</Typography>
            <InputTextField
              {...register("shop_user.first_name")}
              fullWidth
              placeholder="First Name"
              error={errors?.shop_user?.first_name}
              helperText={errors?.shop_user?.first_name?.message}
              FormHelperTextProps={{
                sx: { color: "red", position: "absolute", bottom: -20 },
              }}
            />
          </Grid>
          <Grid item xs={6} sx={{ pl: 1 }}>
            <Typography className={classes.inputLabel}>*Last Name</Typography>
            <InputTextField
              {...register("shop_user.last_name")}
              fullWidth
              placeholder="Last Name"
              error={errors?.shop_user?.last_name}
              helperText={errors?.shop_user?.last_name?.message}
            />
          </Grid>
        </Grid>
      </Box>
      <Box>
        <Typography className={classes.inputLabel}>*Email Address</Typography>
        <InputTextField
          {...register("shop_user.email")}
          fullWidth
          placeholder="you@example.com"
          onChange={(e) => {
            if (errors?.emailChecker) {
              resetEmail();
            }
            register("shop_user.email").onChange(e);
          }}
          onBlur={(e) => {
            if (!errors?.shop_user?.email) {
              checkEmail(e.target.value);
            }
            register("shop_user.email").onBlur(e);
          }}
          error={errors?.shop_user?.email || errors?.emailChecker}
          helperText={
            errors?.shop_user?.email?.message || errors?.emailChecker?.message
          }
          FormHelperTextProps={{
            sx: { color: "red", position: "absolute", bottom: -20 },
          }}
        />
      </Box>
      <Box sx={{ position: "relative" }}>
        <Typography className={classes.inputLabel}>*Password</Typography>
        <InputTextField
          {...register("shop_user.password")}
          fullWidth
          placeholder="********"
          type={!passwordVisible && "password"}
          onChange={(e) => {
            trigger("confirmPassword");
            register("shop_user.password").onChange(e);
          }}
          FormHelperTextProps={{
            sx: { color: "red", position: "absolute", bottom: -30 },
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment
                position="end"
                onClick={passwordVisibilityHandler}
              >
                <PasswordVisibilityIcon visible={passwordVisible} />
              </InputAdornment>
            ),
          }}
          error={errors?.shop_user?.password}
          helperText={errors?.shop_user?.password?.message}
        />
        {shop_user?.password && (
          <PasswordStrengthBar
            password={shop_user?.password}
            style={{ position: "absolute", width: "100%" }}
          />
        )}
      </Box>
      <Box>
        <Typography className={classes.inputLabel}>Confirm Password</Typography>
        <InputTextField
          {...register("confirmPassword")}
          fullWidth
          placeholder="********"
          type={!confirmPasswordVisible && "password"}
          InputProps={{
            endAdornment: (
              <InputAdornment
                position="end"
                onClick={confirmPasswordVisibilityHandler}
              >
                <PasswordVisibilityIcon visible={confirmPasswordVisible} />
              </InputAdornment>
            ),
          }}
          error={errors?.confirmPassword}
          helperText={errors?.confirmPassword?.message}
        />
      </Box>
      <div className={classes.nextButtonDiv}>
        <Button
          variant="contained"
          fullWidth
          type="submit"
          className={classes.nextButton}
        >
          Next
        </Button>
      </div>
    </Box>
  );
};

export default UserForm;
