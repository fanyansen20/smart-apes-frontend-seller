import React, { memo } from "react";
import { styled } from "@mui/material/styles";
import Switch from "@mui/material/Switch";
import { FormHelperText } from "@mui/material";

const AntSwitch = styled(Switch)(({ theme }) => ({
  width: 48,
  height: 24,
  padding: 0,
  display: "flex",
  "& .MuiSwitch-switchBase": {
    padding: 3,
    paddingLeft: 4,
    "&.Mui-checked": {
      transform: "translateX(22px)",
      color: "#fff",
      "& + .MuiSwitch-track": {
        opacity: 1,
        backgroundColor: "#7E54F1",
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.5,
        transform: "none",
      },
    },
  },
  "& .MuiSwitch-thumb": {
    // boxShadow: "0 2px 4px 0 rgb(0 35 11 / 20%)",
    width: 18,
    height: 18,
    borderRadius: 100,
    transition: theme.transitions.create(["width"], {
      duration: 200,
    }),
  },
  "& .MuiSwitch-track": {
    borderRadius: 100,
    opacity: 1,
    backgroundColor:
      theme.palette.mode === "dark"
        ? "rgba(255,255,255,.35)"
        : "rgba(0,0,0,.25)",
    boxSizing: "border-box",
  },
}));

function SwitchInput(props) {
  const { error, helperText, ...otherProps } = props;

  return (
    <>
      <AntSwitch {...otherProps} />
      {error && helperText && (
        <FormHelperText error={Boolean(error)}>{helperText}</FormHelperText>
      )}
    </>
  );
}

export default memo(SwitchInput);
