import React, { memo } from "react";
import { Button, styled } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";

const StyledButton = styled(Button)(() => ({
  fontFamily: ['"Poppins"', "Roboto"].join(","),
  fontSize: 12,
  fontWeight: "700",
  textTransform: "none",
  borderRadius: "5px",
  padding: "10px 30px",
}));

function PrimaryButton(props) {
  const { dashedBorder, sx, loading, disabled, ...allProps } = props;

  const dashedBorderStyle =
    (dashedBorder && {
      border: "1px dashed rgba(25, 118, 210, 0.5) !important",
    }) ||
    {};
  const containedStyle =
    (props.variant === "contained" && {
      backgroundColor: "#7E54F1",
      "&:hover": {
        backgroundColor: "#7E54F1",
        ...dashedBorder,
      },
    }) ||
    {};
  const outlinedStyle =
    (props.variant === "outlined" && {
      color: "#7E54F1",
      borderColor: "#7E54F1",
      backgroundColor: "#F1ECFF",
      "&:hover": {
        ...dashedBorder,
        backgroundColor: "#E4DAFF",
      },
    }) ||
    {};

  return (
    <StyledButton
      {...(dashedBorder ? { variant: "dashed" } : {})}
      sx={{ ...sx, ...dashedBorderStyle, ...containedStyle, ...outlinedStyle }}
      {...allProps}
      startIcon={
        loading ? (
          <CircularProgress color="inherit" size={20} />
        ) : (
          allProps?.startIcon
        )
      }
      disabled={loading ? true : disabled}
    >
      {props.children}
    </StyledButton>
  );
}

export default memo(PrimaryButton);
