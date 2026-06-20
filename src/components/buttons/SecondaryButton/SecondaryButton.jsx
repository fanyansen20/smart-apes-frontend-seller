import React, { memo } from "react";
import { Button } from "@mui/material";
import "./style.scss";

function SecondaryButton({ children, className, ...otherProps }) {
  return (
    <Button {...otherProps} className={`secondary-button ${className}`}>
      {children}
    </Button>
  );
}

export default memo(SecondaryButton);
