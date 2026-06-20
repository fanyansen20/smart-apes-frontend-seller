import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Grid from "@mui/material/Grid";
import ExpiredLink from "../../assets/images/ExpiredLink.svg";
import SuccessVerifyEmail from "../../assets/images/SuccessVerifyEmail.svg";
import { GridContainerStyles } from "./Style";
import { useDispatch, useSelector } from "react-redux";
import LoadingPage from "../LoadingPage";
import { fetchVerifyEmail } from "../../store/verifyEmail/verifyEmailSlice";

function LoaderVerifyEmail() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, responseCode, error } = useSelector(
    (state) => state.verifyEmail
  );
  const [queryParams] = useSearchParams();
  const token = queryParams.get("token");

  useEffect(() => {
    dispatch(fetchVerifyEmail({ token }));
  }, [dispatch, token]);

  useEffect(() => {
    if (status === "succeeded") {
      setTimeout(() => {
        navigate("/login");
      }, 3000);
    }

    if (responseCode === 401) {
      setTimeout(() => {
        navigate("/register");
      }, 3000);
    }
  }, [status, responseCode, navigate]);

  if (status === "loading") {
    return <LoadingPage />;
  }

  return (
    <Grid
      container
      spacing={2}
      sx={GridContainerStyles}
      direction="column"
      justifyContent="center"
      alignItems="center"
    >
      {status === "succeeded" && (
        <Grid item>
          <img src={SuccessVerifyEmail} alt="success-verify-email" />
        </Grid>
      )}
      {responseCode === 401 && (
        <Grid item>
          <img src={ExpiredLink} alt="expired-link" />
        </Grid>
      )}

      {status === "failed" && responseCode !== 401 && (
        <Grid item>
          Response Code : {responseCode}
          <br />
          Message : {error}
        </Grid>
      )}
    </Grid>
  );
}

export default LoaderVerifyEmail;
