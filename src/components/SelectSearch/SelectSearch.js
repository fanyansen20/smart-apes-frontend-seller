// React
import React, { memo } from "react";

// MUI
import { Autocomplete, TextField, CircularProgress } from "@mui/material";

const SelectSearch = (props) => {
  const {
    options, // option state from parent
    selected, // default value
    setSelected, // setSelected state from parent
    handleSearch, // function call api
    placeholder, // placeholder for input
    isLoading, // set loading api call
    disabled,
    error,
    helperText,
    getOptionLabel,
    onChange,
  } = props;
  return (
    <Autocomplete
      {...props}
      size="small"
      sx={{
        "& .MuiInputBase-root.Mui-disabled": {
          background: "#F5F5F5",
        },
      }}
      value={selected || undefined}
      defaultValue={undefined}
      onChange={(event, newValue, reason) => {
        if (setSelected) {
          setSelected(newValue);
        }
        if (onChange) {
          onChange(event, newValue, reason);
        }
      }}
      onInputChange={(event, newInputValue) => {
        if (handleSearch) {
          handleSearch(newInputValue);
        }
      }}
      getOptionLabel={(option) =>
        getOptionLabel ? getOptionLabel(option) : option.label
      }
      options={options}
      loading={isLoading}
      loadingText={
        <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
          <CircularProgress size={20} thickness={5} variant="indeterminate" />
          <p>Loading...</p>
        </div>
      }
      renderInput={(params) => (
        <TextField
          {...params}
          disabled={disabled}
          error={error}
          helperText={helperText}
          placeholder={placeholder}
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
          }}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {isLoading ? (
                  <CircularProgress color="inherit" size={20} />
                ) : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );
};

export default memo(SelectSearch);
