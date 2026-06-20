// React
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// MUI
import { CircularProgress } from "@mui/material";

// Styles
import classes from "./NotFound.module.scss";

// Assets
import { ReactComponent as NoPage } from "../../assets/images/no-children.svg";

const NotFound = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timeOutId = setTimeout(() => {
      navigate("/dashboard");
    }, 3000);
    return () => clearTimeout(timeOutId);
  }, []); //eslint-disable-line

  return (
    <div className={classes.container404}>
      <NoPage className={classes.notFoundImage} />
      <h1>Sorry, page not found.</h1>
      <div>
        <CircularProgress size={20} color="inherit" />
        <h3> Redirecting to homepage...</h3>
      </div>
    </div>
  );
};

export default NotFound;
