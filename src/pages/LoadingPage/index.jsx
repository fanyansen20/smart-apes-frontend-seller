import React from "react";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import LoadingIllustration from "../../assets/images/LoadingIllustration.png";
import {
  shortTitleMessageStyles,
  shortDescMessageStyles,
  StyledCircularProgress,
  GridContainerStyles,
} from "./Style";

function LoadingPage() {
  return (
    <Grid
      container
      spacing={1}
      sx={GridContainerStyles}
      direction="column"
      justifyContent="center"
      alignItems="center"
    >
      <Grid item display="contents">
        <img src={LoadingIllustration} width="38%" alt="loading-illustration" />
      </Grid>

      <Grid item>
        <Typography sx={shortTitleMessageStyles}>
          Please Wait a Second
        </Typography>
      </Grid>

      <Grid item>
        <Typography sx={shortDescMessageStyles}>
          We’re redirecting you now, please wait.
        </Typography>
      </Grid>

      <Grid item>
        <StyledCircularProgress size="3vw" />
      </Grid>
    </Grid>
  );
}

export default LoadingPage;
