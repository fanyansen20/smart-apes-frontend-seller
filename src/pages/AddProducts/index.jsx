import React, { useState, useCallback, useEffect } from "react";
import { Grid, Stack } from "@mui/material";
import CardForm from "../../components/CardForm";
import classes from "./AddProducts.module.scss";
import PrimaryButton from "../../components/buttons/PrimaryButton";
import { useSnackbar } from "notistack";
import { useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewProduct,
  resetStatus,
} from "../../store/addProducts/addProductsSlice";
import IconButton from "@mui/material/IconButton";
import ClearIcon from "@mui/icons-material/Clear";
import { useCardSections } from "./cardSections";
import { createData, parseDataProductIntoFormData } from "./services";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { addProductsSchema } from "./validationSchema";
import {
  initProductInformation,
  initVariantDetails,
  initVariantList,
} from "./initialValues";
import { capitalCase } from "change-case";
import LoadingAnimation from "../../components/LoadingAnimation";
import {
  fetchProductById,
  resetStatus as resetStatusGetProductById,
} from "../../store/getProductById/getProductByIdSlice";
import ErrorIllustration from "../../components/ErrorIllustration";
import {
  patchProductById,
  resetStatus as resetStatusPatch,
} from "../../store/patchProductById/patchProductByIdSlice";
import { filterObject } from "../../utils";
import {
  ALLOWED_ACTION_PARAM,
  VALID_PRODUCT_TYPE,
  VARIANT_DETAIL_KEYS,
} from "./constants";

export default function AddProducts() {
  const dispatch = useDispatch();
  const { productType, productAction, productId } = useParams();
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const { status: statusPatchProductById, error: errorPatchProductById } =
    useSelector((state) => state.patchProductById);
  const { status: statusAddProduct, error: errorAddProduct } = useSelector(
    (state) => state.addProducts
  );
  const { default_shop_address } = useSelector((state) => state.auth.authData);
  const {
    data: dataProductById,
    status: statusGetProductById,
    error: errorGetProductById,
  } = useSelector((state) => state.getProductById);
  const navigate = useNavigate();

  const defaultValues = {
    specificationOptions: [],
    specificationsList: [],
    selectedNestedCategory: null,
    ...initProductInformation({ productType }),
    variant_details: [...initVariantDetails],
    rowsVariant: [],
    variantList: [],
    productAdditionalImages: [],
    productImageCovers: null,
    additional_video_urls: [],
    titleChecker: null,
    is_featured: false,
    status: "ACTIVE",
    patchValues: {},
    descText: "",
    additional_video_url: "",
  };

  const productForm = useForm({
    defaultValues,
    mode: "all",
    shouldFocusError: true,
    resolver: yupResolver(addProductsSchema),
  });

  const [showAddVariant, setShowAddVariant] = useState(false);
  const [showAddWholesale, setShowAddWholesale] = useState(false);

  const [allVariantData, setAllVariantData] = useState(null);
  const [allWeightData, setAllWeightData] = useState(null);

  const [rowsVariant, setRowsVariant] = useState([]);

  const [saveButton, setSaveButton] = useState(null);

  const [specificationOptions, setSpecificationOptions] = useState([]);

  const [specificationsList, setSpecificationsList] = useState([]);

  const [variantList, setVariantList] = useState([]);

  const [productsPhotos, setProductsPhotos] = useState({
    productImageCovers: null,
    productAdditionalImages: [],
    additional_video_urls: [],
  });

  const [productInformation, setProductInformation] = useState({
    title: "",
    type: productType,
    desc: "",
    child_category_id: "",
  });

  const [stockAndPrice, setStockAndPrice] = useState({
    status: "ACTIVE",
  });

  const [weightAndDelivery, setWeightAndDelivery] = useState({
    custom_delivery_service_ids: [],
  });

  const [uploadProducts, setUploadProducts] = useState({
    productsFile: null,
  });

  const [variant_details, setVariantDetails] = useState(initVariantDetails);

  const [deliveryType, setDeliveryType] = useState("");
  const [selectedNestedCategory, setSelectedNestedCategory] = useState("");

  const [defaultMinOrder, setDefaultMinOrder] = useState(null);
  const [defaultProductStatus, setDefaultProductStatus] = useState(true);

  const productFields = Object.keys({
    ...productsPhotos,
    ...productInformation,
    ...stockAndPrice,
    // ...weightAndDelivery,
    variant_details,
  });

  const { additional_video_urls, is_featured, patchValues } =
    productForm.getValues();

  useEffect(() => {
    if (allVariantData) {
      const { rowsVariantData, variantListData, minOrder, productStatus } =
        allVariantData;

      setRowsVariant(rowsVariantData);
      setVariantList(variantListData);
      setDefaultMinOrder(minOrder);
      setDefaultProductStatus(productStatus);
      setAllVariantData(null);
    }
  }, [allVariantData]);

  useEffect(() => {
    if (allWeightData) {
      const {
        productWeight,
        productVolume,
        custom_delivery_service_ids,
        deliveryType,
      } = allWeightData;

      setVariantDetails([
        {
          ...variant_details[0],
          dimension: {
            ...variant_details[0].dimension,
            ...productVolume,
          },
          weight: {
            ...variant_details[0].weight,
            value: productWeight,
          },
        },
      ]);

      setDeliveryType(deliveryType);

      setWeightAndDelivery({
        ...weightAndDelivery,
        custom_delivery_service_ids,
      });

      setAllWeightData(null);
    }
  }, [allWeightData, variant_details, deliveryType, weightAndDelivery]);

  useEffect(() => {
    if (variant_details[0].is_enabled !== defaultProductStatus) {
      setDefaultProductStatus(variant_details[0].is_enabled);
    }
  }, [variant_details, defaultProductStatus]);

  useEffect(() => {
    if (
      productId &&
      productAction === "edit" &&
      dataProductById?.variant_details
    ) {
      productForm.setValue("variant_details", dataProductById?.variant_details);
    }
  }, [dataProductById, productForm, productId, productAction]);

  const action = useCallback(
    (snackbarId) => (
      <>
        <IconButton
          sx={{ color: "white", textTransform: "none" }}
          size="small"
          onClick={() => {
            closeSnackbar(snackbarId);
          }}
        >
          <ClearIcon />
        </IconButton>
      </>
    ),
    [closeSnackbar]
  );

  const cardFormSections = useCardSections({
    productsPhotos,
    setProductsPhotos,
    productInformation,
    selectedNestedCategory,
    specificationOptions,
    specificationsList,
    setSpecificationOptions,
    setSpecificationsList,
    setSelectedNestedCategory,
    setProductInformation,
    stockAndPrice,
    variantList,
    showAddVariant,
    showAddWholesale,
    rowsVariant,
    defaultMinOrder,
    defaultProductStatus,
    setVariantDetails,
    setRowsVariant,
    setVariantList,
    setShowAddVariant,
    setShowAddWholesale,
    setAllVariantData,
    setStockAndPrice,
    productType,
    weightAndDelivery,
    variant_details,
    deliveryType,
    setAllWeightData,
    setWeightAndDelivery,
    uploadProducts,
    setUploadProducts,
    createData,
    initVariantDetails,
    initVariantList,
    productForm,
  });

  const resetValues = () => {
    const { additional_video_urls } = productForm.getValues();
    productForm.reset(defaultValues);
    setVariantDetails(initVariantDetails);

    if (showAddVariant) {
      setShowAddVariant(false);
      setRowsVariant([createData("Variant 1", "", [])]);
    }
    if (additional_video_urls[0]) {
      productForm.reset();
      setProductsPhotos(productsPhotos);
    }
  };

  useEffect(() => {
    if (statusAddProduct === "failed") {
      enqueueSnackbar(errorAddProduct, {
        action,
        autoHideDuration: 3000,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      dispatch(resetStatus());
    }
  }, [statusAddProduct, enqueueSnackbar, action, dispatch, errorAddProduct]);

  useEffect(() => {
    if (statusPatchProductById === "failed") {
      enqueueSnackbar(errorPatchProductById, {
        action,
        autoHideDuration: 3000,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      dispatch(resetStatusPatch());
    }
  }, [
    statusPatchProductById,
    enqueueSnackbar,
    action,
    dispatch,
    errorPatchProductById,
  ]);

  const onSubmit = (value, productFields) => {
    try {
      const valueResult = parseDataProductIntoFormData({
        action: productAction,
        productData: value,
        productFields,
      });
      if (productId && productAction === "edit") {
        dispatch(
          patchProductById({ product_id: productId, value: valueResult })
        );
      } else {
        dispatch(addNewProduct(valueResult));
      }
    } catch (err) {
      enqueueSnackbar(err, {
        action,
        autoHideDuration: 2000,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      if (productId && productAction === "edit") {
        dispatch(resetStatusPatch());
      } else {
        dispatch(resetStatus());
      }
    }
  };

  useEffect(() => {
    dispatch(resetStatusGetProductById());
    dispatch(resetStatus());
    dispatch(resetStatusPatch());
  }, [dispatch]);

  useEffect(() => {
    if (
      dataProductById?.id === productId &&
      (dataProductById?.has_active_bundle ||
        dataProductById?.has_upcoming_bundle)
    ) {
      navigate("/products");
    }
  }, [productId, dataProductById]);

  useEffect(() => {
    if (productId && statusGetProductById === "idle") {
      dispatch(
        fetchProductById({
          productId,
        })
      );
    }
  }, [productId, dispatch, statusGetProductById]);

  const getProductDetailImages = () => {
    const { variantList } = productForm.getValues();
    const productDetailImages = variantList.map(
      (item) => item.productVariantImg
    );

    return productDetailImages.filter(
      (item) => !!item && typeof item !== "string"
    );
  };

  const generateVariantDetails = () => {
    const { variant_details, variantList, rowsVariant } =
      productForm.getValues();
    const generateResult = (result) =>
      result.map((item) => {
        const filteredKeys = [...VARIANT_DETAIL_KEYS];
        if (item.image_url === "") {
          filteredKeys.push("image_url", "image_url_500", "image_url_700");
        }

        return filterObject(item, filteredKeys);
      });

    const mapDiscountData = (discount) =>
      discount
        ? {
            status: discount?.status,
            final_price: discount?.final_price,
          }
        : {};

    if (
      rowsVariant[0]?.variantValue?.length > 0 ||
      rowsVariant[1]?.variantValue?.length > 0
    ) {
      const detailList = variantList.map((list) => {
        return list.details.map((value) => {
          const { secondVariant, discount, ...otherValue } = value;
          const variant_combo = rowsVariant
            .map((row, rowId) => ({
              name: row.variantType,
              value: rowId === 0 ? list.firstVariant : secondVariant,
            }))
            .filter((item) => !!item);
          return {
            ...otherValue,
            variant_combo,
            weight: {
              ...variant_details[0].weight,
            },
            dimension: {
              ...variant_details[0].dimension,
            },
            is_enabled: true,
            discount: mapDiscountData(discount),
          };
        });
      });

      const result = [].concat.apply([], detailList);

      return generateResult(result);
    }

    const filteredVariantDetails = variant_details.map((detail) => {
      const { discount, ...otherValue } = detail;

      return {
        ...otherValue,
        is_enabled: true,
        discount: mapDiscountData(discount),
      };
    });

    return generateResult(filteredVariantDetails);
  };

  const saveProducts = () => {
    const { specificationsList } = productForm.getValues();
    const specifications = specificationsList
      .map((item) => {
        if (item.id && item.specification_value_id) {
          return {
            keyId: item.id,
            valueId: item.specification_value_id,
          };
        }

        return undefined;
      })
      .filter((item) => !!item);

    const details = specificationsList
      .map((item) => {
        if (!item.id || !item.specification_value_id) {
          return {
            key: item.title,
            value: item.specification_value,
          };
        }
        return undefined;
      })
      .filter((item) => !!item);

    const shopData = {
      shop_address_id: default_shop_address.id,
    };

    const currentProductField = [
      ...productFields,
      "is_featured",
      "specifications",
      "details",
      "productVariantDetailImages",
      "additional_image_urls",
      ...Object.keys(shopData),
    ];

    if (productId && productAction === "edit") {
      if (patchValues?.specificationsList?.length > 0) {
        productForm.setValue("patchValues.specifications", specifications);
        productForm.setValue("patchValues.details", details);
      }

      if (patchValues?.variantList?.length > 0) {
        productForm.setValue(
          "patchValues.variant_details",
          generateVariantDetails()
        );
        productForm.setValue(
          "patchValues.productVariantDetailImages",
          getProductDetailImages()
        );
      }
    }

    const submitData = (obj) => ({
      ...(Object.keys(obj).length > 0 ? shopData : {}),
      ...obj,
    });

    const generatedVariantDetailsData = generateVariantDetails();

    if (dataProductById?.has_active_bundle) {
      generatedVariantDetailsData.forEach((_, idx) => {
        delete generatedVariantDetailsData[idx].base_price;
      });
    }

    const submitDataResult =
      Object.keys(patchValues).length > 0 &&
      productId &&
      productAction === "edit"
        ? submitData({
            ...patchValues,
            ...(patchValues?.variantList || patchValues?.variant_details
              ? { variant_details: generatedVariantDetailsData }
              : {}),
          })
        : submitData({
            // ...weightAndDelivery,
            is_featured,
            variant_details: generatedVariantDetailsData,
            specifications,
            details,
            status: defaultProductStatus ? "ACTIVE" : "INACTIVE",
            ...productForm.getValues(),
            additional_video_urls: additional_video_urls.filter(
              (item) => !!item
            ),
            productVariantDetailImages: getProductDetailImages(),
          });
    onSubmit({ ...submitDataResult }, currentProductField);
  };

  const successSnackbar = () => {
    enqueueSnackbar(`Success ${capitalCase(productAction)} New Products`, {
      action,
      autoHideDuration: 3000,
      variant: "success",
      anchorOrigin: {
        vertical: "top",
        horizontal: "right",
      },
    });
  };

  if (statusAddProduct === "succeeded") {
    resetValues();
    successSnackbar();
    if (saveButton === "saveOnly") {
      navigate("/products");
    }
    dispatch(resetStatus());
  }

  if (statusPatchProductById === "succeeded") {
    successSnackbar();
    if (saveButton === "saveOnly") {
      navigate("/products");
    }
    dispatch(resetStatusPatch());
    dispatch(resetStatusGetProductById());
  }

  if (
    !ALLOWED_ACTION_PARAM.includes(productAction) ||
    !VALID_PRODUCT_TYPE.includes(productType)
  ) {
    return <ErrorIllustration errorMsg={"Oops! I think You're lost!"} />;
  }

  if (statusGetProductById === "loading") {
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

  if (statusGetProductById === "failed") {
    return <ErrorIllustration errorMsg={errorGetProductById} />;
  }

  const submitProduct = (e, action) => {
    productForm.setValue("variant_details", generateVariantDetails(), {
      shouldValidate: true,
    });
    productForm.trigger().then(() => {
      const totalErrors = Object.keys(productForm.formState.errors)?.length;
      if (totalErrors === 0) {
        setSaveButton(action);
        saveProducts();
      }
    });
  };

  return (
    <FormProvider {...productForm}>
      <Grid container className={classes.addProducts} rowSpacing={2}>
        <Grid item md="12">
          <h2 className={classes.addProductsTitle}>
            {capitalCase(productAction)} {productAction === "add" && "New "}
            Product
          </h2>
        </Grid>
        {cardFormSections.map(
          (props, index) =>
            props && (
              <Grid key={index} item md="12">
                <CardForm {...props} />
              </Grid>
            )
        )}
        <Grid item md="12">
          <Stack direction="row" justifyContent="end" spacing={1}>
            <PrimaryButton
              variant="outlined"
              onClick={() => navigate("/products")}
            >
              Cancel
            </PrimaryButton>
            {productAction === "add" && (
              <PrimaryButton
                loading={
                  (statusAddProduct === "loading" ||
                    statusPatchProductById === "loading") &&
                  saveButton === "saveAndAdd"
                }
                variant="outlined"
                onClick={(e) => submitProduct(e, "saveAndAdd")}
              >
                Save and Add Products
              </PrimaryButton>
            )}
            <PrimaryButton
              loading={
                (statusAddProduct === "loading" ||
                  statusPatchProductById === "loading") &&
                saveButton === "saveOnly"
              }
              variant="contained"
              disabled={
                productAction === "edit" &&
                productForm.watch("patchValues") &&
                Object.keys(productForm.watch("patchValues")).length === 0
              }
              onClick={(e) => submitProduct(e, "saveOnly")}
            >
              Save Product
            </PrimaryButton>
          </Stack>
        </Grid>
      </Grid>
    </FormProvider>
  );
}
