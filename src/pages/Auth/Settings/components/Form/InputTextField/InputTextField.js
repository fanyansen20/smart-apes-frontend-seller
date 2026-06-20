import React, { memo } from "react";

//MUI
import { TextField, InputAdornment } from "@mui/material";

//Style
import classes from "./InputTextField.module.scss";

const InputTextField = ({
  label,
  value,
  inputRef,
  defaultValue,
  name,
  handleChange,
  onBlur,
  onKeyDown,
  error,
  type,
  placeholder,
  helperText,
  startContent,
  readOnly,
  fontsize = 1,
  inputComponent,
  disabled,
  ...rest
}) => {
  return (
    <div className={classes.containerInputTextField}>
      {label && (
        <label className={error ? classes.labeError : classes.label}>
          {label}
        </label>
      )}

      <TextField
        {...rest}
        className={classes.formCustom}
        fullWidth
        value={value}
        inputRef={inputRef}
        defaultValue={defaultValue}
        name={name}
        error={helperText && true}
        onChange={handleChange}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        variant="outlined"
        size="small"
        type={type}
        disabled={disabled}
        helperText={helperText}
        sx={{
          "& input::placeholder": {
            fontSize: "14px", // customize the font size here
          },
          "& .MuiOutlinedInput-root": {
            // "& fieldset": {
            //   borderColor: "#7e54f1",
            // },
            // "&:hover fieldset": {
            //   borderColor: "white",
            // },
            "&.Mui-focused fieldset": {
              borderColor: "#7e54f1",
              padding: 0,
            },
          },
          "& .MuiOutlinedInput-input": {
            padding: 1,
            fontSize: `${fontsize}rem`,
          },
        }}
        FormHelperTextProps={{
          classes: {
            root: classes.textFieldHelperText,
          },
        }}
        InputProps={{
          readOnly: readOnly,
          startAdornment: startContent ? (
            <InputAdornment position="start">{startContent}</InputAdornment>
          ) : null,
          inputComponent: inputComponent,
        }}
      />
    </div>
  );
};

export default memo(InputTextField);
