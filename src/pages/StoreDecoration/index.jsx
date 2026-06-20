import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FormProvider, useForm } from "react-hook-form";
import { useSnackbar } from "notistack";
import { yupResolver } from "@hookform/resolvers/yup";
import { Grid, Stack } from "@mui/material";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import Typography from "@mui/material/Typography";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import VisibilityIcon from "@mui/icons-material/Visibility";
import {
  decorationButton,
  decorationCardContent,
  decorationCardStyle,
  decorationCardTitle,
  decorationPageTitle,
} from "./Style";
import useFormDecoration from "./Hooks/useFormDecoration";
import CardForm from "../../components/CardForm";
import PrimaryButton from "../../components/buttons/PrimaryButton";
import { storeDecorationPayloadSchema } from "./validationSchema";
import {
  patchStoreDecoration,
  resetStatus,
} from "../../store/patchStoreDecoration/patchStoreDecorationSlice";
import { parseStoreDecorationObjectIntoFormData } from "./Services";
import {
  getStoreDecoration,
  resetStatus as resetStatusStoreDecoration,
} from "../../store/getStoreDecoration/getStoreDecoration";
import LoadingAnimation from "../../components/LoadingAnimation";
import { setShopData } from "../../store/auth/authSlice";

function StoreDecoration() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const {
    data,
    status: statusGetStoreDecoration,
    error: errorGetStoreDecoration,
  } = useSelector((state) => state.getStoreDecoration);
  const { shop } = useSelector((state) => state.auth.authData);
  const { status, error } = useSelector((state) => state.patchStoreDecoration);

  const { is_show_featured_products, logo_url, banner_url, desc } = data;

  const formDecorationContent = useFormDecoration();
  const decorationForm = useForm({
    mode: "all",
    defaultValues: {
      is_show_featured_products,
      desc,
      store_logo: logo_url,
      store_banner: banner_url,
    },
    shouldFocusError: true,
    resolver: yupResolver(storeDecorationPayloadSchema),
  });

  useEffect(() => {
    if (status === "failed") {
      enqueueSnackbar(error, {
        autoHideDuration: 3000,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      dispatch(resetStatus());
    }
  }, [status, enqueueSnackbar, dispatch, error]);

  useEffect(() => {
    if (statusGetStoreDecoration === "failed") {
      enqueueSnackbar(errorGetStoreDecoration, {
        autoHideDuration: 3000,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      dispatch(resetStatusStoreDecoration());
    }
  }, [
    statusGetStoreDecoration,
    enqueueSnackbar,
    dispatch,
    errorGetStoreDecoration,
  ]);

  useEffect(() => {
    dispatch(getStoreDecoration({ slug: shop?.slug })).then(() => {
      decorationForm.setValue(
        "is_show_featured_products",
        is_show_featured_products
      );
      decorationForm.setValue("desc", desc);
      decorationForm.setValue("store_logo", logo_url);
      decorationForm.setValue("store_banner", banner_url);
    });
  }, [
    dispatch,
    decorationForm,
    desc,
    logo_url,
    banner_url,
    is_show_featured_products,
  ]);

  useEffect(() => {
    if (status === "succeeded") {
      enqueueSnackbar("Store Decoration Updated Successfully", {
        autoHideDuration: 2000,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      dispatch(resetStatus());
    }
  }, [status, dispatch, enqueueSnackbar]);

  const isFormTriggered = async () => {
    const triggerForm = new Promise((resolve) => {
      decorationForm.trigger().then(() => {
        resolve(true);
      });
    });

    return await triggerForm;
  };

  const onSubmit = () => {
    if (
      isFormTriggered() &&
      Object.values(decorationForm.formState.errors).length === 0
    ) {
      dispatch(
        patchStoreDecoration({
          shop_id: shop?.id,
          value:
            decorationForm.getValues()?.patchValues &&
            parseStoreDecorationObjectIntoFormData(
              decorationForm.getValues()?.patchValues
            ),
        })
      ).then((res) => dispatch(setShopData(res.payload)));
    }
  };

  if (statusGetStoreDecoration === "loading") {
    return (
      <Grid item md="12">
        <Stack
          sx={{ padding: "38vh", alignItems: "center" }}
          justifyContent="center"
        >
          <LoadingAnimation size={60} thickness={4} />
        </Stack>
      </Grid>
    );
  }
  return (
    <FormProvider {...decorationForm}>
      <Grid container spacing={3}>
        <Grid item sm={6.4} md={9} lg={10}>
          <Typography variant="h5" sx={decorationPageTitle}>
            <b>Decoration</b>
          </Typography>
        </Grid>
        <Grid item sm={5.6} md={3} lg={2}>
          <Button
            sx={decorationButton}
            href={`${process.env.REACT_APP_MARKETPLACE_URL}/${shop?.slug}`}
            target="_blank"
            startIcon={<VisibilityIcon />}
            variant="outlined"
          >
            Preview Store
          </Button>
        </Grid>
        <Grid item md={12}>
          <Card sx={decorationCardStyle}>
            <CardHeader
              title={<b>Store Display</b>}
              titleTypographyProps={{ sx: decorationCardTitle }}
            />
            <Divider variant="middle" />
            <CardContent sx={decorationCardContent}>
              {formDecorationContent.map((props, idx) => (
                <CardForm key={idx} {...props} />
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item md={12}>
          <Stack direction="row" justifyContent="end" spacing={1}>
            <PrimaryButton variant="outlined" onClick={() => navigate(-1)}>
              Back
            </PrimaryButton>
            <PrimaryButton
              variant="contained"
              loading={status === "loading"}
              onClick={onSubmit}
              disabled={!decorationForm.watch("patchValues")}
            >
              Submit
            </PrimaryButton>
          </Stack>
        </Grid>
      </Grid>
    </FormProvider>
  );
}

export default StoreDecoration;
