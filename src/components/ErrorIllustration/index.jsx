import React, { memo } from "react";
import ErrorIllustrationImg from "../../assets/images/ErrorIllustration.svg";
import { Stack, Typography } from "@mui/material";
import { styles } from "./Style";

function ErrorIllustration({ errorMsg }) {
  return (
    <Stack direction="column" alignItems="center">
      <img src={ErrorIllustrationImg} alt="Error Illustration" />
      <Typography sx={styles.errorMsgText}>{errorMsg}</Typography>
    </Stack>
  );
}

export default memo(ErrorIllustration);
