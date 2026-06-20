//React
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

//Yup
import { object, string } from "yup";

//Material UI
import { Button, Box, CircularProgress } from "@mui/material";

// Components
import InputTextField from "../Settings/components/Form/InputTextField/InputTextField";
import { ReactComponent as MailIcon } from "../../../assets/images/mail.svg";

// API
import { postForgotPassword } from "../../../api/auth/postForgotPassword";

//CSS
import classes from "./ForgotPassword.module.scss";

const SendEmailForgotPassword = () => {
  // Form state
  const emailInput = useRef();
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMailSent, setIsMailSent] = useState(false);

  //Yup Schema
  const userSchema = object({
    email: string()
      .email("Email is not valid")
      .required("Email cannot be empty"),
  });

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setError("");
    try {
      setIsLoading(true);
      const email = emailInput.current.value;

      // Validate input
      await userSchema.validate({ email }).catch(function (e) {
        throw new Error(e?.message);
      });

      await postForgotPassword({ email });

      setIsMailSent(true);
    } catch (error) {
      setError(error?.message ? error.message : error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={classes.container}>
      <div className={classes.leftDiv}></div>
      <div className={classes.rightDiv}>
        {!isMailSent ? (
          <Box
            className={classes.content}
            component="form"
            onSubmit={handleSendEmail}
          >
            <h1 className={classes.title}>Forgot Password</h1>
            <Box>
              <label className={classes.inputLabel}>Email Address</label>
              <InputTextField
                fullWidth
                placeholder="you@example.com"
                inputRef={emailInput}
                className={classes.formInput}
                onChange={() => setError()}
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
            <div className={classes.additionalLinkDiv}>
              <div className={classes.linkDiv}>
                <p className={classes.text}>Already have an account?</p>
                <Link to="/login">
                  <p className={classes.link}>Sign in</p>
                </Link>
              </div>
            </div>
          </Box>
        ) : (
          <Box className={classes.contentMail}>
            <MailIcon />
            <h1>Success!</h1>
            <h3>
              Only one step remaining. Please check your email for confirmation
            </h3>
          </Box>
        )}
      </div>
    </div>
  );
};

export default SendEmailForgotPassword;
