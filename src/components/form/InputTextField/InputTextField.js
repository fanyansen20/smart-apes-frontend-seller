import { useState } from "react";

//MUI
import { TextField, InputAdornment, IconButton } from "@mui/material";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import VisibilityIcon from "@mui/icons-material/Visibility";
import classes from "./InputTextField.module.scss";

const InputTextField = ({
  type,
  label,
  error,
  helperText,
  passwordHelper,
  handleChange,
  flagIcon,
  ...muiTextFieldProps
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const handleClickShowPassword = () => setShowPassword((show) => !show);
  return (
    <div className={classes["container-input-text-field"]}>
      {label ? (
        <label className={error ? classes["label-error"] : classes["label"]}>
          {label}
        </label>
      ) : null}
      <TextField
        fullWidth
        error={helperText && true}
        onChange={handleChange}
        size="small"
        type={showPassword ? "text" : type}
        helperText={helperText}
        FormHelperTextProps={{
          classes: {
            root: classes["textField-helper-text"],
          },
        }}
        sx={{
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
        }}
        InputProps={{
          endAdornment: passwordHelper && (
            <InputAdornment position="end">
              <IconButton
                aria-label="toggle password visibility"
                onClick={handleClickShowPassword}
                edge="end"
              >
                {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
          startAdornment: flagIcon && (
            <InputAdornment position="start">
              <div className={classes.flagContainer}>
                <img src={flagIcon} />
                <p>SGD$</p>
              </div>
            </InputAdornment>
          ),
        }}
        {...muiTextFieldProps}
      />
    </div>
  );
};

export default InputTextField;
