// React
import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";

// MUI
import { Grid, Button } from "@mui/material";
import { useSnackbar } from "notistack";
import classes from "./PasswordAndSecurity.module.scss";

// Components
import InputTextField from "../../../../../components/form/InputTextField/InputTextField";

// Helper
import { axiosInstance } from "../../../../../config/api";
import { object, string } from "yup";

const PasswordAndSecurity = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatNewPassword, setRepeatNewPassword] = useState("");
  const [errors, setErrors] = useState({
    currentPassword: "",
    newPassword: "",
    repeatNewPassword: "",
  });
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const navigate = useNavigate();

  // Init first render
  const firstRender = useRef(true);

  // Snackbar action
  const action = useCallback(
    (snackbarId) => (
      <>
        <Button
          sx={{ color: "white", textTransform: "none" }}
          size="small"
          onClick={() => {
            closeSnackbar(snackbarId);
          }}
        >
          Dismiss
        </Button>
      </>
    ),
    [closeSnackbar]
  );

  // Validate Input
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    handleValidation();
    //eslint-disable-next-line
  }, [currentPassword, newPassword, repeatNewPassword]);

  //Yup Schema
  let validationSchema = object({
    currentPassword: string().required("Please insert your current password"),
    newPassword: string()
      .required("Please insert your new password")
      .min(8, "Password must be at least 8 characters")
      .test(
        "passwords-different",
        "New password couldn't be same with current password",
        function (value) {
          return this.parent.currentPassword !== value;
        }
      )
      .test(
        "contain-number",
        "Your password should contain number",
        function (value) {
          return /\d/.test(value);
        }
      ),
    repeatNewPassword: string()
      .required("Please confirm your new password")
      .test("passwords-match", "Passwords must match", function (value) {
        return this.parent.newPassword === value;
      }),
  });

  //Handle validation
  const handleValidation = async () => {
    try {
      setErrors({});
      // Validate input
      await validationSchema
        .validate(
          { currentPassword, newPassword, repeatNewPassword },
          { abortEarly: false }
        )
        .catch(function (e) {
          let _errors = {};

          for (let i = 0; i < e.inner.length; i++) {
            _errors[e.inner[i].path] = e.inner[i].message;
          }

          setErrors(_errors);
          throw new Error(e);
        });
    } catch (error) {
      console.error(error.message);
    }
  };

  // Handle Submit
  const handleSubmit = async () => {
    try {
      const userData = JSON.parse(localStorage?.shopData);
      const data = {
        old_password: currentPassword,
        new_password: newPassword,
        confirm_password: repeatNewPassword,
      };
      await axiosInstance.patch(
        `/shop-users/${userData.shop_user_id}/password`,
        data
      );

      // Send notification
      enqueueSnackbar("Password changed successfully", {
        action,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });

      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (error) {
      if (error?.response?.status === 400) {
        const messages = error.response.data.message.split(",");
        enqueueSnackbar(messages[0], {
          action,
          variant: "error",
          anchorOrigin: {
            vertical: "top",
            horizontal: "right",
          },
        });
      }
    }
  };

  return (
    <div className={classes.container} style={{ minHeight: "0" }}>
      <p className={classes.title}>Change Password</p>
      <Grid container spacing={2}>
        <Grid item md={12}>
          <InputTextField
            label="Current Password"
            value={currentPassword}
            handleChange={(e) => setCurrentPassword(e.target.value)}
            error={false}
            type="password"
            helperText={errors?.currentPassword}
            passwordHelper
          />
        </Grid>
        <Grid item md={12}>
          <InputTextField
            label="New Password"
            value={newPassword}
            handleChange={(e) => setNewPassword(e.target.value)}
            error={false}
            type="password"
            helperText={errors?.newPassword}
            passwordHelper
          />
        </Grid>
        <Grid item md={12}>
          <InputTextField
            label="Confirm New Password"
            value={repeatNewPassword}
            handleChange={(e) => setRepeatNewPassword(e.target.value)}
            error={false}
            type="password"
            helperText={errors?.repeatNewPassword}
            passwordHelper
          />
        </Grid>
        <Grid item md={12}>
          <div className={classes.btnGroup}>
            <Link to="/">
              <Button>Back</Button>
            </Link>
            <Button
              disabled={Object.keys(errors).length !== 0}
              onClick={handleSubmit}
            >
              Save Changes
            </Button>
          </div>
        </Grid>
      </Grid>
    </div>
  );
};

export default PasswordAndSecurity;
