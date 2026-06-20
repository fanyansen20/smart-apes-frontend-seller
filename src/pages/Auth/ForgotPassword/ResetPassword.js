//React
import { useRef, useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import useNotification from "../../../hooks/useNotification";

//API
import { postResetPassword } from "../../../api/auth/postResetPassword";
import { checkResetPasswordToken } from "../../../api/auth/checkResetPasswordToken";

//Yup
import { object, string } from "yup";

//Material UI
import { Button, Box, CircularProgress } from "@mui/material";

// Components
import InputTextField from "../../../components/form/InputTextField/InputTextField";
import LoadingPage from "../../LoadingPage";

//CSS
import classes from "./ForgotPassword.module.scss";

const ResetPassword = () => {
  const [_msg, sendNotification] = useNotification();
  const passwordInput = useRef();
  const confirmPasswordInput = useRef();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(true);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");

  //Yup Schema
  const validationSchema = object({
    newPassword: string()
      .required("New Password cannot be empty")
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be less than 128 characters")
      .test(
        "contain-lowercase-letter",
        "Your password must have at least 1 lowercase letter",
        function (value) {
          return /[a-z]/.test(value);
        }
      )
      .test(
        "contain-uppercase-letter",
        "Your password must have at least 1 uppercase letter",
        function (value) {
          return /[A-Z]/.test(value);
        }
      )
      .test(
        "contain-number",
        "Your password must have at least 1 number",
        function (value) {
          return /\d/.test(value);
        }
      )
      .test(
        "contain-special-character",
        "Your password must have at least 1 special character ",
        function (value) {
          // eslint-disable-next-line no-useless-escape
          return /[ !"#$%&'()*+,.:;<=>?@[^_`{|}~\-\/\\\[\]]/.test(value);
        }
      ),
    confirmNewPassword: string()
      .required("New Password cannot be empty")
      .test("passwords-match", "Passwords must match", function (value) {
        return this.parent.newPassword === value;
      }),
  });

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setIsLoading(true);
      const newPassword = passwordInput.current.value;
      const confirmNewPassword = confirmPasswordInput.current.value;

      // Validate input
      await validationSchema
        .validate({ newPassword, confirmNewPassword })
        .catch(function (e) {
          throw new Error(e?.message);
        });

      await postResetPassword(token, { password: confirmNewPassword }).then(
        () =>
          setTimeout(() => {
            navigate("/login");
          }, 1500)
      );

      sendNotification({
        msg: "Password successfully changed",
        variant: "success",
      });
    } catch (error) {
      setError(error?.message ? error.message : error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkTokenValidity = async () => {
    try {
      await checkResetPasswordToken(token);
      setIsCheckingToken(false);
    } catch (error) {
      setTimeout(() => {
        navigate("/blank");
      }, 2000);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/forgot-password");
    } else {
      checkTokenValidity();
    }
  }, []);

  if (isCheckingToken) return <LoadingPage />;

  return (
    <div className={classes.container}>
      <div className={classes.leftDiv}></div>
      <div className={classes.rightDiv}>
        <Box
          className={classes.content}
          component="form"
          onSubmit={handleResetPassword}
        >
          <h1 className={classes.title}>Reset Password</h1>
          <Box>
            <label className={classes.inputLabel}>New Password</label>
            <InputTextField
              fullWidth
              placeholder="Please enter your new password"
              inputRef={passwordInput}
              className={classes.formInput}
              type="password"
              passwordHelper
            />
          </Box>
          <Box>
            <label className={classes.inputLabel}>Confirm New Password</label>
            <InputTextField
              fullWidth
              placeholder="Please confirm your new password"
              inputRef={confirmPasswordInput}
              className={classes.formInput}
              type="password"
              passwordHelper
            />
          </Box>
          {error && <p className={classes.errorText}>{error}</p>}
          <div>
            <Button
              variant="contained"
              fullWidth
              type="submit"
              className={classes.submitBtn}
              disabled={isLoading}
            >
              {isLoading ? <CircularProgress size="14" /> : "Submit"}
            </Button>
          </div>
        </Box>
      </div>
    </div>
  );
};

export default ResetPassword;
