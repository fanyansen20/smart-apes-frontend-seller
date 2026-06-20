// React
import React, { useEffect, useState } from "react";

// CSS
import classes from "./AuthenticationSuccess.module.scss";

// Images
import SignUpSuccessMessage from "../../../assets/images/SignUpSuccessful.png";
import { useNavigate } from "react-router";

const AuthenticationSuccess = (props) => {
  const navigate = useNavigate();
  const [redirectPage, setRedirect] = useState(false);
  const { step } = props;

  useEffect(() => {
    if (step === 4) {
      setTimeout(() => {
        setRedirect(true);
      }, 2000);
    }
  }, [step]);

  if (redirectPage) {
    setRedirect(false);
    navigate("/login");
  }

  return (
    <div className={classes.successDiv}>
      <img src={SignUpSuccessMessage} alt="mail" />
    </div>
  );
};

export default AuthenticationSuccess;
