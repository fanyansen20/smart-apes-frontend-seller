import React, { memo, useState, useEffect } from "react";
import { Button, Stack, Typography } from "@mui/material";
import InputBase from "@mui/material/InputBase";
import { styled } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import { useDropzone } from "react-dropzone";
import Label from "../LabelInput";
import { NumericFormat } from "react-number-format";
import FormHelperText from "@mui/material/FormHelperText";
import "./style.scss";

const InputStyle = ({ theme }) => ({
  position: "relative",
  border: "1px solid #ced4da",
  fontSize: 14,
  padding: "6px 12px",
  transition: theme.transitions.create([
    "border-color",
    "background-color",
    "box-shadow",
  ]),
  fontFamily: "Poppins",
  fontWeight: 400,
  borderRadius: 4,
  "&:focus-within": {
    borderColor: "#7E54F1",
  },
  "&::placeholder": {
    color: "#ABABAB",
  },
  width: "100%",
});

const CustomInputFile = styled(Button)(({ theme, addStyles }) => ({
  ...InputStyle({ theme }),
  color: "#D9D9D9",
  textTransform: "none",
  justifyContent: "flex-start",
  ...addStyles,
}));

const CustomTextField = styled(InputBase)(({ theme, addStyles, primary }) => ({
  ...InputStyle({ theme }),
  ...addStyles,
  "& .Mui-disabled": {
    color: "#FFFFFF !important",
    backgroundColor: primary ? "#7E54F1 !important" : "#D9D9D9",
  },
}));

const CustomTextGroup = styled(Button)(({ addStyles }) => ({
  fontFamily: "Poppins",
  fontSize: 12,
  textTransform: "none",
  padding: "11px 14px",
  margin: "-1px",
  ...addStyles,
}));

function TextField(props) {
  const {
    label,
    id,
    textRight,
    textLeft,
    optional,
    inputFile,
    placeholder,
    onChangeFile,
    onRemoveFile,
    acceptFile,
    startAdornment,
    inputProps,
    type,
    error,
    helperText,
    maxLength,
    displayCount,
    ...allProps
  } = props;
  const idValue = id || "CustomInput";

  const { getInputProps, open, acceptedFiles } = useDropzone({
    // Disable click and keydown behavior
    noClick: true,
    noKeyboard: true,
    maxFiles: 1,
    accept: acceptFile,
  });

  const [fileName, setFileName] = useState(null);

  useEffect(() => {
    if (acceptedFiles[0]) {
      if (onChangeFile) {
        onChangeFile(acceptedFiles[0]);
      }
      setFileName(acceptedFiles[0].name);
    }
  }, [acceptedFiles, onChangeFile]);

  const groupTextRightClass = textRight && {
    padding: "0px 12px",
    paddingRight: 0,
  };

  const groupTextLeftClass = textLeft && {
    padding: "0px 12px",
    paddingLeft: 0,
  };

  const groupBtnRightClass =
    (textRight && {
      borderTopLeftRadius: 0,
      borderBottomLeftRadius: 0,
    }) ||
    {};

  const groupBtnLeftClass =
    (textLeft && {
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
      minWidth: 45,
    }) ||
    {};

  const LabelElement = () =>
    label && <Label htmlFor={idValue} value={label} optional={optional} />;

  const errorStyle = {
    borderColor: "#d32f2f",
    "&:focus-within": {
      borderColor: "#d32f2f",
    },
  };

  return (
    <Stack direction="column" className="input-text">
      <LabelElement />
      {inputFile && (
        <Stack direction="row">
          <input {...getInputProps()} />
          <CustomInputFile
            {...allProps}
            id={idValue}
            onClick={open}
            addStyles={
              fileName && {
                borderTopRightRadius: 0,
                borderBottomRightRadius: 0,
              }
            }
            startIcon={<AddIcon sx={{ color: "black" }} />}
          >
            {fileName || placeholder}
          </CustomInputFile>
          {fileName && (
            <CustomTextGroup
              addStyles={
                fileName && {
                  borderTopLeftRadius: 0,
                  borderBottomLeftRadius: 0,
                }
              }
              variant="contained"
              color="error"
              onClick={() => {
                if (onRemoveFile) {
                  onRemoveFile();
                }
                setFileName(null);
              }}
            >
              Remove
            </CustomTextGroup>
          )}
        </Stack>
      )}
      {!inputFile && type !== "number" && (
        <CustomTextField
          {...allProps}
          id={idValue}
          placeholder={placeholder}
          addStyles={{
            ...groupTextLeftClass,
            ...groupTextRightClass,
            ...(error ? errorStyle : {}),
          }}
          inputProps={{
            ...inputProps,
            sx: {
              ...inputProps?.sx,
              ...(textLeft ? { padding: "4px 9px 5px 16px" } : {}),
            },
            maxLength,
          }}
          startAdornment={
            (textLeft && (
              <CustomTextGroup
                variant="contained"
                addStyles={{
                  ...groupBtnLeftClass,
                  ...groupBtnRightClass,
                }}
                disabled
              >
                {textLeft}
              </CustomTextGroup>
            )) ||
            startAdornment
          }
          endAdornment={
            <>
              {displayCount && (
                <Typography sx={{ color: "#C5C5C5" }}>
                  {props.defaultValue?.length || props.value?.length}/
                  {maxLength}
                </Typography>
              )}
              {textRight && (
                <CustomTextGroup
                  variant="contained"
                  addStyles={{
                    ...groupBtnLeftClass,
                    ...groupBtnRightClass,
                  }}
                  disabled
                >
                  {textRight}
                </CustomTextGroup>
              )}
            </>
          }
        />
      )}
      {!inputFile && type === "number" && (
        <NumericFormat
          {...allProps}
          id={idValue}
          placeholder={placeholder}
          addStyles={{
            ...groupTextLeftClass,
            ...groupTextRightClass,
            ...(error ? errorStyle : {}),
          }}
          customInput={CustomTextField}
          inputProps={{
            ...inputProps,
            sx: {
              ...inputProps?.sx,
              ...(textLeft ? { padding: "4px 9px 5px 16px" } : {}),
            },
            maxLength,
          }}
          startAdornment={
            (textLeft && (
              <CustomTextGroup
                variant="contained"
                addStyles={{
                  ...groupBtnLeftClass,
                  ...groupBtnRightClass,
                }}
                disabled
              >
                {textLeft}
              </CustomTextGroup>
            )) ||
            startAdornment
          }
          endAdornment={
            <>
              {displayCount && (
                <Typography>
                  {props.defaultValue || props.value}/{maxLength}
                </Typography>
              )}
              {textRight && (
                <CustomTextGroup
                  variant="contained"
                  addStyles={{
                    ...groupBtnLeftClass,
                    ...groupBtnRightClass,
                  }}
                  disabled
                >
                  {textRight}
                </CustomTextGroup>
              )}
            </>
          }
        />
      )}
      {error && helperText && (
        <FormHelperText sx={{ marginLeft: 1 }} error={Boolean(error)}>
          {helperText}
        </FormHelperText>
      )}
    </Stack>
  );
}
export default memo(TextField);
