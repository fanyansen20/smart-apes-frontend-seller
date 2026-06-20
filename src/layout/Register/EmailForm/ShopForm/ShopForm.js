//React
import React from "react";
import { useFormContext } from "react-hook-form";

//Redux
import { useDispatch, useSelector } from "react-redux";
import {
  resetStatus as resetStatusShopName,
  resetMessage as resetMessageShopName,
} from "../../../../store/checkShopName/checkShopNameSlice";
import {
  resetStatus as resetStatusPhoneNumber,
  resetMessage as resetMessagePhoneNumber,
} from "../../../../store/checkPhoneNumber/checkPhoneNumberSlice";
import {
  resetStatus as resetStatusPostalCode,
  resetMessage as resetMessagePostalCode,
} from "../../../../store/checkPostalCode/checkPostalCodeSlice";
import {
  fetchStatesSlice,
  resetStatus as resetStatesStatus,
} from "../../../../store/getStates/getStatesSlice";
import {
  fetchCitiesSlice,
  resetStatus as resetCitiesStatus,
} from "../../../../store/getCities/getCitiesSlice";

//Material UI
import {
  Box,
  Button,
  TextField,
  Typography,
  styled,
  FormControl,
  Grid,
  Autocomplete,
  Stack,
} from "@mui/material";
import { useSnackbar } from "notistack";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import CircularProgress from "@mui/material/CircularProgress";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

//Components
import SelectSearch from "../../../../components/SelectSearch/SelectSearch";

//CSS
import classes from "./ShopForm.module.scss";
import { fetchCountries } from "../../../../store/getCountries/getCountriesSlice";
import { statusChecker } from "../services";

const InputTextField = styled(TextField)({
  "& .MuiInputBase-input::placeholder": {
    fontSize: "14px",
  },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "#A5C5F5",
    },
    "&:hover fieldset": {
      borderColor: "#A5C5F5",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#1976d2",
    },
  },
  "& input.Mui-disabled": {
    background: "#F5F5F5",
  },
});

const UserForm = (props) => {
  const {
    register,
    formState: { errors },
    setValue,
    getValues,
    reset,
    handleSubmit,
  } = useFormContext();
  // Redux
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const { loading: loadingCountries, data: dataCountries } = useSelector(
    (state) => state.getCountries
  );

  const { loading: loadingStates, data: dataStates } = useSelector(
    (state) => state.getStates
  );

  const { loading: loadingCities, data: dataCities } = useSelector(
    (state) => state.getCities
  );

  const { error: errorShopNameCheck, responseCode: responseCodeShopNameCheck } =
    useSelector((state) => state.shopNameCheck);

  const {
    error: errorPhoneNumberCheck,
    responseCode: responseCodePhoneNumberCheck,
  } = useSelector((state) => state.phoneNumberCheck);

  const { data: postalCodeCheckData, error: errorPostalCodeCheck } =
    useSelector((state) => state.postalCodeCheck);

  const { shop, shop_address, phone_code, shop_user } = getValues();

  const renderCheckErrorPopUp = (error) => {
    enqueueSnackbar(`Server Error: ${error}`, {
      variant: "error",
      autoHideDuration: 2000,
      anchorOrigin: {
        vertical: "top",
        horizontal: "right",
      },
    });
  };

  const submitWithNoErrors = (_values, e) => {
    e.preventDefault();
    reset((data) => data, { keepValues: true });
    props.nextHandler();
  };

  const resetShopNameCheck = () => {
    dispatch(resetStatusShopName());
    dispatch(resetMessageShopName());
  };

  const resetPhoneNumberCheck = () => {
    dispatch(resetStatusPhoneNumber());
    dispatch(resetMessagePhoneNumber());
  };

  const resetPostalCodeCheck = () => {
    dispatch(resetStatusPostalCode());
    dispatch(resetMessagePostalCode());
  };

  const handleSubmitShop = (errors, e) => {
    e.preventDefault();

    // Check Shop Name first before submit
    setValue("shopNameChecker", shop?.name, {
      shouldValidate: true,
    });
    const statusShopNameCheck = statusChecker({
      success: responseCodeShopNameCheck === 404,
      error: responseCodeShopNameCheck === 200,
      executeIfSuccess: () => {
        resetShopNameCheck();
      },
      executeIfError: () => {
        if (
          responseCodeShopNameCheck !== 404 &&
          responseCodeShopNameCheck !== 200
        ) {
          renderCheckErrorPopUp(errorShopNameCheck);
        }
      },
    });

    // Check Phone Number first before submit
    setValue("phoneNumberChecker", shop_user?.phone_number, {
      shouldValidate: true,
    });

    const statusPhoneNumberCheck = statusChecker({
      success: responseCodePhoneNumberCheck === 404,
      error: responseCodePhoneNumberCheck === 200,
      executeIfSuccess: () => {
        resetPhoneNumberCheck();
      },
      executeIfError: () => {
        if (
          responseCodePhoneNumberCheck !== 404 &&
          responseCodePhoneNumberCheck !== 200
        ) {
          renderCheckErrorPopUp(errorPhoneNumberCheck);
        }
      },
    });

    // Check Phone Number first before submit
    setValue("postalCodeChecker", shop_address?.postal_code, {
      shouldValidate: true,
    });

    const postalCodeCheck = statusChecker({
      success: postalCodeCheckData?.is_postal_code_valid,
      error: errorPostalCodeCheck,
      executeIfSuccess: () => {
        resetPostalCodeCheck();
      },
      executeIfError: () => {
        renderCheckErrorPopUp(errorPostalCodeCheck);
      },
    });

    // Auto select physical product type. Delete this after digital products is implemented 🚮
    setValue(`shop.is_selling_physical_product`, true);
    setValue(`productTypes`, [true, false], {
      shouldValidate: true,
    });

    if (statusShopNameCheck && statusPhoneNumberCheck && postalCodeCheck) {
      const { ...otherErrors } = errors;
      const unnecessaryErrorFields = [
        "isAgree",
        "isAgreePrivacyPolicy",
        "captchaValue",
      ];

      if (
        Object.keys(otherErrors).filter(
          (errorField) => !unnecessaryErrorFields.includes(errorField)
        ).length === 0
      ) {
        reset((data) => data, { keepValues: true, keepIsValid: true });
        props.nextHandler();
      }
    }
  };

  const countryOnChange = (_ev, country, reason) => {
    const resetAction = () => {
      setValue("shop_address.state_id", "", {
        shouldValidate: true,
      });
      dispatch(resetStatesStatus());
      setValue("shop_address.city_id", "", {
        shouldValidate: true,
      });
      dispatch(resetCitiesStatus());
    };

    const setValueAction = (value) => {
      setValue("shop_address.country_id", value, {
        shouldValidate: true,
      });
      resetAction();
    };

    if (reason === "selectOption") {
      setValueAction(country.id);
      setValue("phone_code", country.phone_code, {
        shouldValidate: true,
      });
    }
    if (reason === "clear") {
      setValueAction("");
      setValue("shop_user.phone_number", "", {
        shouldValidate: true,
      });
    }
  };

  const stateOnChange = (_ev, state, reason) => {
    const resetAction = () => {
      setValue("shop_address.city_id", "", {
        shouldValidate: true,
      });
      dispatch(resetCitiesStatus());
    };

    const setValueAction = (value) => {
      setValue("shop_address.state_id", value, {
        shouldValidate: true,
      });
      resetAction();
    };

    if (reason === "selectOption") {
      setValueAction(state.id);
    }
    if (reason === "clear") {
      setValueAction("");
    }
  };

  return (
    <Box
      className={classes.form}
      component="form"
      onSubmit={handleSubmit(submitWithNoErrors, handleSubmitShop)}
      gap={4}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <IconButton onClick={() => props.prevHandler()}>
          <ArrowBackIosNewIcon />
        </IconButton>
        <Typography className={classes.title}>
          Fill your Store Information
        </Typography>
      </Stack>
      <Box>
        <Typography className={classes.inputLabel}>*Store Name</Typography>
        <InputTextField
          {...register("shop.name")}
          onChange={(e) => {
            if (errors?.shopNameChecker) {
              dispatch(resetMessageShopName());
              setValue("shopNameChecker", null, {
                shouldValidate: true,
              });
            }
            register("shop.name").onChange(e);
          }}
          onBlur={(e) => {
            setValue("shopNameChecker", e.target.value, {
              shouldValidate: true,
            });
            register("shop.name").onBlur(e);
          }}
          size="small"
          fullWidth
          placeholder="Input your Store Name"
          FormHelperTextProps={{
            sx: { color: "red", position: "absolute", bottom: -20 },
          }}
          error={errors?.shop?.name || errors?.shopNameChecker}
          helperText={
            errors?.shop?.name?.message || errors?.shopNameChecker?.message
          }
        />
      </Box>
      <Box>
        <Grid container spacing={1}>
          <Grid item md={6}>
            <Typography className={classes.inputLabel}>*Country</Typography>
            <FormControl fullWidth>
              <Autocomplete
                size="small"
                defaultValue={dataCountries?.find(
                  (country) => country.id === shop_address?.country_id
                )}
                onOpen={() => {
                  if (dataCountries.length === 0) {
                    dispatch(fetchCountries());
                  }
                }}
                options={dataCountries}
                getOptionLabel={(option) => option.name}
                loading={loadingCountries}
                onChange={countryOnChange}
                renderOption={(props, option) => (
                  <Box
                    component="li"
                    sx={{ "& > img": { mr: 2, flexShrink: 0 } }}
                    {...props}
                  >
                    <img
                      loading="lazy"
                      width="20"
                      src={`https://flagcdn.com/w20/${option.code.toLowerCase()}.png`}
                      srcSet={`https://flagcdn.com/w40/${option.code.toLowerCase()}.png 2x`}
                      alt=""
                    />
                    {option.name} ({option.code}) +{option.phone_code}
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder="Select Country"
                    error={errors?.shop_address?.country_id}
                    helperText={errors?.shop_address?.country_id?.message}
                    sx={{
                      "& input::placeholder": {
                        fontSize: "14px", // customize the font size here
                      },
                    }}
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <Box
                            sx={{
                              "& > img": {
                                mx: 1,
                                flexShrink: 0,
                                alignItems: "center",
                              },
                            }}
                            {...props}
                          >
                            {shop_address?.country_id && (
                              <img
                                loading="lazy"
                                width="20"
                                src={`https://flagcdn.com/w20/${shop_address?.country_id?.toLowerCase()}.png`}
                                srcSet={`https://flagcdn.com/w40/${shop_address?.country_id?.toLowerCase()}.png 2x`}
                                alt=""
                              />
                            )}
                          </Box>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                      endAdornment: (
                        <>
                          {loadingCountries ? (
                            <CircularProgress color="inherit" size={20} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item md={6}>
            <Typography className={classes.inputLabel}>
              *Phone Number
            </Typography>
            <InputTextField
              {...register("phoneNumberInputValue")}
              onChange={(e) => {
                if (errors?.phoneNumberChecker) {
                  dispatch(resetMessagePhoneNumber());
                  setValue("phoneNumberChecker", null, {
                    shouldValidate: true,
                  });
                }
                register("phoneNumberInputValue").onChange(e);
              }}
              onBlur={(e) => {
                register("phoneNumberInputValue").onBlur(e);
                setValue(
                  "shop_user.phone_number",
                  `+${phone_code}${e.target.value}`,
                  {
                    shouldValidate: true,
                  }
                );
                // trigger("phoneNumberChecker");
                setValue(
                  "phoneNumberChecker",
                  `+${phone_code}${e.target.value}`,
                  { shouldValidate: true }
                );
              }}
              size="small"
              type="number"
              fullWidth
              placeholder={
                shop_address?.country_id
                  ? "Phone Number"
                  : "Select Country First"
              }
              FormHelperTextProps={{
                sx: { color: "red", position: "absolute", bottom: -20 },
              }}
              disabled={!shop_address?.country_id}
              InputProps={{
                maxLength: "12",
                startAdornment: shop_address?.country_id && (
                  <InputAdornment position="start">
                    <Box
                      sx={{
                        overflow: "hidden",
                        color: "#626262",
                        background: "#F5F5F5",
                        padding: "8px",
                        marginLeft: -1.6,
                      }}
                    >
                      +({phone_code})
                    </Box>
                  </InputAdornment>
                ),
              }}
              error={
                errors?.phoneNumberInputValue ||
                errors?.phoneNumberChecker ||
                errors?.shop_user?.phone_number
              }
              helperText={
                errors?.phoneNumberInputValue?.message ||
                errors?.phoneNumberChecker?.message ||
                errors?.shop_user?.phone_number?.message
              }
            />
          </Grid>
        </Grid>
      </Box>
      <Box>
        <Grid container spacing={1}>
          <Grid item md={12}>
            <Typography className={classes.inputLabel}>
              *Province/State
            </Typography>
            <SelectSearch
              placeholder={
                shop_address?.country_id
                  ? "Select Province"
                  : "Select Country First"
              }
              isLoading={loadingStates}
              onOpen={() => {
                dispatch(
                  fetchStatesSlice({ country_id: shop_address?.country_id })
                );
              }}
              selected={dataStates?.find(
                (states) => states.id === shop_address?.state_id
              )}
              options={dataStates}
              autoHighlight
              getOptionLabel={(option) =>
                (dataStates.length > 0 && option.name) || ""
              }
              onChange={stateOnChange}
              disabled={!shop_address?.country_id}
              error={errors?.shop_address?.state_id}
              helperText={errors?.shop_address?.state_id?.message}
            />
          </Grid>
        </Grid>
      </Box>
      <Box>
        <Grid container spacing={1}>
          <Grid item md={6}>
            <Typography className={classes.inputLabel}>*City</Typography>
            <SelectSearch
              placeholder={
                shop_address?.state_id
                  ? "Select City"
                  : "Select Province/State First"
              }
              isLoading={loadingCities}
              onOpen={() => {
                dispatch(
                  fetchCitiesSlice({ state_id: shop_address?.state_id })
                );
              }}
              selected={dataCities?.find(
                (cities) => cities.id === shop_address?.city_id
              )}
              options={dataCities}
              autoHighlight
              getOptionLabel={(option) =>
                (dataCities.length > 0 && option.name) || ""
              }
              onChange={(_ev, cities, reason) => {
                if (reason === "selectOption") {
                  setValue("shop_address.city_id", cities.id, {
                    shouldValidate: true,
                  });
                }
                if (reason === "clear") {
                  setValue("shop_address.city_id", "", {
                    shouldValidate: true,
                  });
                }
              }}
              disabled={!shop_address?.state_id}
              error={errors?.shop_address?.city_id}
              helperText={errors?.shop_address?.city_id?.message}
            />
          </Grid>
          <Grid item md={6}>
            <Typography className={classes.inputLabel}>*Postal Code</Typography>
            <InputTextField
              {...register("shop_address.postal_code")}
              onChange={(e) => {
                if (errors?.postalCodeChecker) {
                  dispatch(resetMessagePostalCode());
                  setValue("postalCodeChecker", null, {
                    shouldValidate: true,
                  });
                }
                register("shop_address.postal_code").onChange(e);
              }}
              onBlur={(e) => {
                setValue("postalCodeChecker", e.target.value, {
                  shouldValidate: true,
                });
                register("shop_address.postal_code").onBlur(e);
              }}
              size="small"
              fullWidth
              placeholder="Input your ZIP Code"
              FormHelperTextProps={{
                sx: { color: "red", position: "absolute", bottom: -20 },
              }}
              error={
                errors?.shop_address?.postal_code || errors?.postalCodeChecker
              }
              helperText={
                errors?.shop_address?.postal_code?.message ||
                errors?.postalCodeChecker?.message
              }
            />
          </Grid>
        </Grid>
      </Box>
      <Box sx={{ position: "relative" }}>
        <Typography className={classes.inputLabel}>*Store Address</Typography>
        <InputTextField
          {...register("shop_address.address_detail")}
          size="small"
          fullWidth
          FormHelperTextProps={{
            sx: { color: "red", position: "absolute", bottom: -20 },
          }}
          placeholder="Input your Store Address"
          error={errors?.shop_address?.address_detail}
          helperText={errors?.shop_address?.address_detail?.message}
        />
      </Box>
      <Box>
        <Typography className={classes.inputLabel}>
          Store Description
        </Typography>
        <InputTextField
          {...register("shop.desc")}
          fullWidth
          multiline
          rows={2}
          maxRows={4}
          placeholder="Input your Store Description"
          error={errors?.shop?.desc}
          helperText={errors?.shop?.desc?.message}
        />
      </Box>
      <div className={classes.nextButtonDiv}>
        <Button
          sx={{
            mb: 4,
          }}
          variant="contained"
          fullWidth
          type="submit"
          className={classes.nextButton}
        >
          Next
        </Button>
      </div>
    </Box>
  );
};

export default UserForm;
