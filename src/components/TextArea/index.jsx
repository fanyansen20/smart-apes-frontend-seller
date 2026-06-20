import React, { memo, useCallback } from "react";
import { styled } from "@mui/material/styles";
import Label from "../input/LabelInput";
import FormHelperText from "@mui/material/FormHelperText";

export const CustomTextArea = styled("textarea")(({ theme, addStyles }) => ({
  borderRadius: 4,
  position: "relative",
  border: "1px solid #ced4da",
  fontSize: 14,
  padding: "10px 12px",
  transition: theme.transitions.create([
    "border-color",
    "background-color",
    "box-shadow",
  ]),
  fontFamily: "Poppins",
  fontWeight: 400,
  "&:focus": {
    borderColor: "#7E54F1",
  },
  "&::placeholder": {
    color: "#D9D9D9",
  },
  "&:focus-visible": {
    outline: "none",
  },
  ...addStyles,
}));

export const TextAreaDiv = styled("div")(() => ({
  display: "grid",
  width: "100%",
}));

function TextArea({
  label,
  id,
  height,
  error,
  helperText,
  onChange,
  ...allProps
}) {
  const idValue = id || "CustomInput";
  const customHeight = height && height + "px !important";

  const LabelElement = () => label && <Label htmlFor={idValue} value={label} />;

  const errorStyles = error
    ? {
        border: "1px solid #d32f2f",
        "&:focus": {
          borderColor: "#d32f2f",
        },
      }
    : {};

  return (
    <TextAreaDiv>
      <LabelElement />
      <CustomTextArea
        addStyles={{
          minHeight: customHeight,
          ...errorStyles,
        }}
        id={idValue}
        {...allProps}
        onChange={useCallback(onChange, [onChange])}
      />
      {error && helperText && (
        <FormHelperText error={Boolean(error)}>{helperText}</FormHelperText>
      )}
    </TextAreaDiv>
  );
}

export default memo(TextArea);
