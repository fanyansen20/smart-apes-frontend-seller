//React
import { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import ReCAPTCHA from "react-google-recaptcha";
import { SITE_KEY } from "../../../constants/signUpConst";

//Redux
import { useDispatch, useSelector } from "react-redux";
import { unwrapResult } from "@reduxjs/toolkit";
import {
  doLogin,
  setLoginData,
  setAxiosToken,
} from "../../../store/auth/authSlice";

//Yup
import { object, string } from "yup";

//Material UI
import {
  Button,
  Box,
  TextField,
  Typography,
  // Divider,
  styled,
  CircularProgress,
  InputAdornment,
} from "@mui/material";
// import google from "../../../assets/icons/google.svg";
import PasswordVisibilityIcon from "../../../components/buttons/PasswordVisibility";

//CSS
import classes from "./Login.module.scss";

//Image
import { fetchProductCategory } from "../../../store/productCategory/productCategorySlice";

const InputTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px",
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

const Login = () => {
  // Form state
  const emailInput = useRef();
  const passwordInput = useRef();
  const [handleError, setHandleError] = useState();
  const [captchaKey, setCaptchaKey] = useState(null);
  const [passwordVisible, setPasswordVisible] = useState(false);

  const { isLoading } = useSelector((store) => store.auth);
  const navigate = useNavigate();
  const captchaRef = useRef(null);

  const passwordVisibilityHandler = () => {
    setPasswordVisible(!passwordVisible);
  };

  useEffect(() => {
    captchaRef.current.reset();
    setCaptchaKey(null);
  }, []);

  //Yup Schema
  let userSchema = object({
    email: string()
      .email("Email is not valid")
      .required("Email cannot be empty"),
    password: string().required("Password cannot be empty"),
    captchaKey:
      process.env.NODE_ENV === "development"
        ? string().nullable()
        : string().nullable().required("You must fill the captcha"),
  });

  // Redux
  const dispatch = useDispatch();

  // Check if logged in
  useEffect(() => {
    const token = localStorage.token;

    if (token) return navigate("/dashboard");
  }, [navigate]);

  // Clear errors on change
  const handleClearError = () => {
    setHandleError(null);
  };

  // Sign in on submit
  const signInHandler = async (e) => {
    e.preventDefault();
    try {
      setHandleError(null);
      let email = emailInput.current.value;
      let password = passwordInput.current.value;

      // Validate input
      await userSchema
        .validate({ email, password, captchaKey })
        .catch(function (e) {
          throw new Error(e);
        });

      // Login payload
      let data = {
        email,
        password,
      };

      // Login with redux function
      const resultAction = await dispatch(doLogin({ data, captchaKey }));
      const response = unwrapResult(resultAction);

      // Persist token in localStorage
      dispatch(setLoginData(response));

      // Set axios header
      dispatch(setAxiosToken(response.tokens.access.token));

      dispatch(fetchProductCategory());
      navigate("/dashboard");
    } catch (error) {
      setHandleError(error?.message ? error.message : error);
    }
  };
  return (
    <div className={classes.container}>
      <div className={classes.leftDiv}></div>
      <div className={classes.rightDiv}>
        <Box
          className={classes.loginDiv}
          component="form"
          onSubmit={signInHandler}
        >
          <Box>
            <Typography className={classes.welcomeBack}>
              Welcome back 👋
            </Typography>
            <Typography className={classes.title}>
              Login to your seller account
            </Typography>
          </Box>
          <Box>
            <Typography className={classes.inputLabel}>
              Email Address
            </Typography>
            <InputTextField
              fullWidth
              placeholder="you@example.com"
              inputRef={emailInput}
              className={classes.formInput}
              onChange={handleClearError}
            />
          </Box>
          <Box>
            <Typography className={classes.inputLabel}>Password</Typography>
            <InputTextField
              fullWidth
              placeholder="Please enter your password"
              type={!passwordVisible && "password"}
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
              inputRef={passwordInput}
              className={classes.formInput}
              onChange={handleClearError}
            />
          </Box>
          <Box alignSelf="center">
            {process.env.NODE_ENV === "development" && (
              <p>👨🏻‍💻 No need captcha in this development environment 👩🏻‍💻</p>
            )}
            <ReCAPTCHA
              ref={captchaRef}
              sitekey={SITE_KEY}
              onChange={(value) => setCaptchaKey(value)}
            />
          </Box>
          {handleError && (
            <Box>
              <Typography sx={{ color: "red" }}>
                {handleError.replace("ValidationError: ", "")}
              </Typography>
            </Box>
          )}
          <div className={classes.signInButtonDiv}>
            <Button
              variant="contained"
              fullWidth
              type="submit"
              className={classes.signInButton}
              disabled={isLoading}
            >
              {isLoading ? (
                <CircularProgress
                  size="1.5em"
                  sx={{
                    size: 14,
                    "& .MuiCircularProgress-circleIndeterminate": {
                      color: "#FFFFFF",
                    },
                  }}
                />
              ) : (
                "Sign In"
              )}
            </Button>
          </div>
          {/* <Divider>Or</Divider>
          <div className={classes.googleSignInButtonDiv}>
            <Button fullWidth className={classes.googleSignInButton}>
              <img src={google} alt="google" />
              Sign in with Google
            </Button>
          </div> */}
          <div className={classes.additionalLinkDiv}>
            <div className={classes.registerLinkDiv}>
              <Typography className={classes.registerText}>
                Dont have an account?
              </Typography>
              <Link to="/register">
                <Typography className={classes.registerLink}>
                  Sign up
                </Typography>
              </Link>
            </div>
            <div>
              <Link to="/forgot-password">
                <Typography className={classes.forgotPasswordLink}>
                  Forgot Password
                </Typography>
              </Link>
            </div>
          </div>
        </Box>
      </div>
    </div>
  );
};

export default Login;
