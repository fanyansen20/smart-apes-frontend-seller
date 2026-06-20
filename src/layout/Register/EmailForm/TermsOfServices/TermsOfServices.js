import React, { memo, useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useFormContext } from "react-hook-form";
import {
  Box,
  FormHelperText,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import FormGroup from "@mui/material/FormGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import LoadingButton from "@mui/lab/LoadingButton";
import ReCAPTCHA from "react-google-recaptcha";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";
import { data } from "./data";
import { ListInfo, SubTitle } from "./styledComponents";
import classes from "./TermsOfServices.module.scss";
import custom from "./style.module.scss";
import SquareRoundedIcon from "@mui/icons-material/SquareRounded";
import CropSquareRoundedIcon from "@mui/icons-material/CropSquareRounded";
import { SITE_KEY } from "../../../../constants/signUpConst";
import {
  doRegister,
  resetStatus,
} from "../../../../store/register/registerSlice";
import { useSnackbar } from "notistack";

function TermsOfServices(props) {
  const {
    register,
    formState: { errors },
    setValue,
    getValues,
    reset,
    handleSubmit,
  } = useFormContext();
  const dispatch = useDispatch();
  const { loading, success, error } = useSelector((state) => state.register);

  const [loadCaptcha, setLoadCaptcha] = useState(false);
  const { enqueueSnackbar } = useSnackbar();
  const captchaRef = useRef(null);

  useEffect(() => {
    captchaRef.current.reset();
  }, []);

  useEffect(() => {
    if (error) {
      enqueueSnackbar(error, {
        variant: "error",
        autoHideDuration: 2000,
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    }
  }, [error, enqueueSnackbar]);

  useEffect(() => {
    if (!loadCaptcha) {
      setTimeout(async () => {
        const loadAction = new Promise((resolve) => {
          if (captchaRef?.current?.reset) {
            captchaRef?.current?.reset();
            resolve(true);
          }
        });
        const result = await loadAction;
        if (result) {
          setLoadCaptcha(true);
        }
      }, 1500);
    }
  }, [loadCaptcha]);

  useEffect(() => {
    reset((data) => data, { keepValues: true });
  }, [reset, getValues]);

  useEffect(() => {
    if (success) {
      props.nextHandler();
      dispatch(resetStatus());
    }
  }, [success, props, dispatch]);

  const onSubmit = async (values) => {
    const { shop, shop_user, shop_address, captchaValue } = values;
    const data = { shop, shop_user, shop_address };
    dispatch(doRegister({ data, captchaToken: captchaValue }));

    const checkIfSuccess = new Promise((resolve) => {
      if (success) {
        resolve(success);
      }
    });

    const result = await checkIfSuccess;

    if (result) {
      props.nextHandler();
    }
  };

  const renderMessage = () => {
    const errorCheck =
      errors?.isAgree || errors?.isAgreePrivacyPolicy || errors?.captchaValue;
    const errorMessage =
      errors?.isAgree?.message ||
      errors?.isAgreePrivacyPolicy?.message ||
      errors?.captchaValue?.message;

    if (errorCheck) {
      return (
        <FormHelperText error={Boolean(errorCheck)}>
          {errorMessage}
        </FormHelperText>
      );
    }
  };

  return (
    <Grid container className={classes.selectDiv}>
      <Grid item md={12}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <IconButton
            onClick={() => {
              props.prevHandler();
              setLoadCaptcha(false);
            }}
          >
            <ArrowBackIosNewIcon />
          </IconButton>
          <Typography className={classes.title}>
            Terms and Conditions
          </Typography>
        </Stack>
      </Grid>
      <Grid item md={12}>
        <Paper className={classes.termInfo} elevation={2}>
          <Box
            sx={{
              my: 2,
              overflow: "auto",
              height: "381px",
              "::-webkit-scrollbar": {
                width: 10,
              },
              "::-webkit-scrollbar-thumb": {
                background: "rgb(218, 218, 218)",
                borderRadius: "4px",
                height: 78,
              },
            }}
          >
            <ol className={custom.orderedListNumber}>
              {data.map((item, dataIdx) => (
                <SubTitle key={dataIdx}>
                  <li>
                    {item.title}
                    {item.list.length === 1 && (
                      <ListInfo>{item.list[0]}</ListInfo>
                    )}
                    {item.list.length > 1 && (
                      <ol className={custom.orderedListNumber}>
                        {item.list.map((vList, listIdx) => (
                          <ListInfo key={listIdx}>
                            <li>{vList}</li>
                          </ListInfo>
                        ))}
                      </ol>
                    )}
                  </li>
                </SubTitle>
              ))}
            </ol>
          </Box>
        </Paper>
        <FormGroup>
          <ListInfo>
            <FormControlLabel
              {...register("isAgree")}
              control={
                <Checkbox
                  icon={<CropSquareRoundedIcon />}
                  checkedIcon={<SquareRoundedIcon />}
                />
              }
              label={
                <ListInfo sx={{ mt: 0 }}>
                  I Accept and Agree SMART APES Terms and Conditions
                </ListInfo>
              }
            />
          </ListInfo>
          <ListInfo>
            <FormControlLabel
              {...register("isAgreePrivacyPolicy")}
              control={
                <Checkbox
                  icon={<CropSquareRoundedIcon />}
                  checkedIcon={<SquareRoundedIcon />}
                />
              }
              label={
                <ListInfo sx={{ mt: 0 }}>
                  I Accept and Agree SMART APES Privacy Policy
                </ListInfo>
              }
            />
          </ListInfo>
        </FormGroup>
      </Grid>
      <Grid item md={12} alignSelf="center">
        <ReCAPTCHA
          ref={captchaRef}
          sitekey={SITE_KEY}
          onChange={(value) =>
            setValue("captchaValue", value, { shouldValidate: true })
          }
        />
      </Grid>
      <Grid item md={12}>
        {renderMessage()}
      </Grid>
      <Grid item md={12}>
        <div className={classes.nextButtonDiv}>
          <LoadingButton
            loading={loading}
            loadingPosition="start"
            variant="contained"
            fullWidth
            type="submit"
            className={classes.nextButton}
            onClick={handleSubmit(onSubmit)}
          >
            Submit
          </LoadingButton>
        </div>
      </Grid>
    </Grid>
  );
}

export default memo(TermsOfServices);
