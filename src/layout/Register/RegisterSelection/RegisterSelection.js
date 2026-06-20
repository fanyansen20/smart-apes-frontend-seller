//Material UI
import { Button, Divider, Typography } from "@mui/material";
import { EmailOutlined } from "@mui/icons-material";

//CSS
import classes from "./RegisterSelection.module.scss";

//Images
import google from "../../../assets/icons/google.svg";

const RegisterSelection = (props) => {
  const emailHandler = () => {
    props.selectHandler("email");
  };
  return (
    <div className={classes.selectDiv}>
      <Typography className={classes.title}>
        Sign Up for your account
      </Typography>
      <div className={classes.googleSignupButtonDiv}>
        <Button fullWidth className={classes.googleSignUpButton}>
          <img src={google} alt="google" />
          <Typography className={classes.buttonText}>
            Sign Up with Google
          </Typography>
        </Button>
      </div>
      <Divider>Or</Divider>
      <div className={classes.emailSignUpButtonDiv}>
        <Button
          fullWidth
          className={classes.emailSignUpButton}
          onClick={emailHandler}
        >
          <EmailOutlined />
          <Typography className={classes.buttonText}>
            Sign Up with Email
          </Typography>
        </Button>
      </div>
    </div>
  );
};

export default RegisterSelection;
