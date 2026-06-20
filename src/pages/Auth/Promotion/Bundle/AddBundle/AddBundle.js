// React
import { yupResolver } from "@hookform/resolvers/yup";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { array, boolean, date, number, object, string } from "yup";
import { axiosInstance } from "../../../../../config/api";
import useNotification from "../../../../../hooks/useNotification";
import { fetchProductsByShopId } from "../../../../../store/getProductsByShopId/getProductsByShopIdSlice";

// MUI
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {
  Button,
  CircularProgress,
  Grid,
  Step,
  StepLabel,
  Stepper,
  Tooltip,
} from "@mui/material";

// Styles
import classes from "./AddBundle.module.scss";

// Components
import NoImage from "../../../../../assets/images/no-image.svg";
import BundleOverview from "./components/BundleOverview";
import ProductDiscount from "./components/ProductDiscount";
import ProductSelection from "./components/ProductSelection";

const STEPS = [
  "Choose Main Product",
  "Choose Other Product",
  "Set the Discount",
];

const FORM_HEADER = [
  {
    title: "Choose Main Product",
    subTitle:
      "Main product will ensures smooth integration and visibility for the bundle",
  },
  {
    title: "Choose Other Products",
    subTitle: "You need to choose the other product to your bundle",
  },
  {
    title: "Set the Bundle Discount",
    subTitle: "You need to set up the bundle discount",
  },
];

const AddBundle = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [_msg, sendNotification] = useNotification();
  const [activeStep, setActiveStep] = useState(0);
  const [search, setSearch] = useState("");
  const [oldSearch, setOldSearch] = useState("");
  const [isFetchedAll, setIsFetchedAll] = useState(false);
  const [page, setPage] = useState(1);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [totalDiscount, setTotalDiscount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const shopData = useSelector((state) => state?.auth?.authData?.shop);

  // Yup schema
  const bundleValidation = object({
    name: string()
      .min(5, "Min. 5 characters")
      .required("Please insert bundle name"),
    startDate: date()
      .typeError("Please insert start date")
      .required("Please insert start date")
      .test(
        "allowedMinDate",
        "Start date should be later than now",
        (value) => {
          return moment(new Date()).diff(moment(value), "minutes") < 0;
        }
      ),
    endDate: date()
      .typeError("Please insert end date")
      .required("Please insert end date")
      .test(
        "allowedMinDate",
        "End date should be later than start date",
        (value, context) => {
          const startDate = context?.parent?.startDate || new Date();
          return moment(startDate).diff(moment(value), "minutes") < 0;
        }
      ),
    totalQuota: number()
      .typeError("Please enter valid number")
      .moreThan(0, "Please enter valid number")
      .required("Please insert total quota"),
    quotaPerCheckout: string().when("quotaPerCheckoutActive", {
      is: true,
      then: string().notRequired(),
      otherwise: string()
        .required("Please insert limit per checkout")
        .test("number only", "Please insert valid number", (value) =>
          /^\d+$/.test(value)
        ),
    }),
    quotaPerCheckoutActive: boolean(),
    items: array().of(
      object().shape({
        qty: number()
          .typeError("Please enter valid number")
          .moreThan(0, "Please enter valid number")
          .required("Please insert total quota")
          .test(
            "allowedMaxValue",
            "Cannot exceed product stock",
            (value, context) => {
              const indexProduct = context?.options?.index;
              const productStock =
                selectedProducts?.[indexProduct]?.total_stock;
              const variantStock = selectedProducts[
                indexProduct
              ]?.selectedVariants?.reduce((sum, { stock }) => sum + stock, 0);
              const stock = variantStock ?? productStock;
              return value <= stock;
            }
          ),
        variantDetails: array().of(
          object().shape({
            discountFinalPrice: number("Please insert valid number")
              .min(0.01, "Please insert valid number")
              .typeError("Please insert valid number")
              .test(
                "allowedMaxValue",
                "Cannot exceed base price",
                (value, context) => {
                  const indexProduct = parseInt(
                    context.path.split("[")[1].split("]")[0],
                    10
                  );
                  const indexVariant = context?.options?.index;
                  const basePriceVariant =
                    selectedProducts?.[indexProduct]?.selectedVariants?.[
                      indexVariant
                    ]?.base_price?.$numberDecimal;
                  const basePriceNoVariant =
                    selectedProducts?.[indexProduct]?.variant_details?.[
                      indexVariant
                    ]?.base_price?.$numberDecimal;
                  const basePrice = basePriceVariant ?? basePriceNoVariant;

                  return value <= basePrice;
                }
              ),
            discountPercentage: number()
              .typeError("Please insert valid number")
              .max(99.99, "Max. 99.99%"),
          })
        ),
      })
    ),
  });

  const bundleForm = useForm({
    mode: "all",
    resolver: yupResolver(bundleValidation),
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const payload = {
        name: data.name,
        start_date: new Date(data.startDate).toISOString(),
        end_date: new Date(data.endDate).toISOString(),
        total_quota: data.totalQuota,
        quota_per_checkout: data.quotaPerCheckout || 0,
        quota_per_checkout_active: !data.quotaPerCheckoutActive,
        items: data.items.map((product, idxProduct) => ({
          product_id: selectedProducts?.[idxProduct]?.id,
          qty: product.qty,
          variant_details: product?.variantDetails?.map(
            (variant, idxVariant) => ({
              variant_id:
                selectedProducts?.[idxProduct]?.selectedVariants?.[idxVariant]
                  ?.id,
              discount_final_price: variant.discountFinalPrice,
              discount_percent: variant.discountPercentage,
            })
          ),
        })),
      };

      await axiosInstance.post("/bundles", payload);

      sendNotification({
        msg: "Bundle successfully created",
        variant: "success",
      });

      navigate("/promotion");
    } catch (error) {
      sendNotification({
        msg: error?.response?.data?.message || "Unable to create bundle",
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const subscription = bundleForm.watch((value) => {
      // console.log(value, "sub");
      getTotalDiscount(value);
    });
    return () => subscription.unsubscribe();
  }, [bundleForm.watch]);

  const getTotalDiscount = (form) => {
    let discount = 0;
    form?.items?.forEach((product) => {
      product?.variantDetails?.forEach((variant) => {
        const discountPrice =
          variant.discountFinalPrice ?? parseFloat(variant.basePrice);
        const discountPerVariant =
          parseFloat(variant.basePrice) - discountPrice;
        discount += discountPerVariant;
      });
    });

    setTotalDiscount(discount.toFixed(2));
  };

  const handleSearch = (query) => {
    setIsLoadingProduct(false);
    setIsFetchedAll(false);
    setSearch((prevSearch) => {
      setOldSearch(prevSearch);
      return query;
    });
  };

  const handleSetMainProduct = (_e, product) => {
    const isProductExist = selectedProducts.find(
      (selected) => selected.id === product.id
    );

    if (isProductExist) {
      return sendNotification({
        msg: "Product already selected",
        variant: "error",
      });
    }

    let selectAllVariants = product;
    selectAllVariants = {
      ...product,
      selectedVariants: product.variant_details.map((variant) => ({
        ...variant,
        checked: true,
      })),
    };

    if (!selectedProducts[0]) {
      setSelectedProducts([selectAllVariants]);
    } else {
      const _selectedProducts = [...selectedProducts];
      _selectedProducts[0] = selectAllVariants;

      setSelectedProducts(_selectedProducts);

      const formProductItems = bundleForm.watch()?.items;
      // Clear discount and price value of previous selected product
      if (formProductItems) {
        const mainProduct = {
          qty: "",
          variantDetails: [],
        };

        bundleForm.setValue("items.[0]", mainProduct);
      }
    }
  };

  const handleSetAdditionalProducts = (e, product) => {
    if (e.target.checked) {
      if (selectedProducts.length < 1) return;
      if (selectedProducts.length > 4) {
        return sendNotification({
          msg: "Bundle has reached maximum product (5)",
          variant: "error",
        });
      }

      let selectAllVariants;
      selectAllVariants = {
        ...product,
        selectedVariants: product.variant_details.map((variant) => ({
          ...variant,
          checked: true,
        })),
      };

      const _selectedProducts = [...selectedProducts, selectAllVariants];
      setSelectedProducts(_selectedProducts);
    } else {
      const _selectedProducts = [...selectedProducts].filter(
        (item) => item.id !== product.id
      );

      const formProductItems = bundleForm.watch()?.items;

      // Clear discount and price value of previous selected product
      if (formProductItems) {
        const productIndex = selectedProducts.findIndex(
          (item) => item?.id === product?.id
        );

        const _formProductItems = formProductItems.filter(
          (_, index) => index !== productIndex
        );

        bundleForm.setValue("items", _formProductItems);
      }

      setSelectedProducts(_selectedProducts);
    }
  };

  const handleSetVariantsMainProduct = (e, product, variant) => {
    const _selectedProducts = [...selectedProducts];

    if (e.target.checked === true) {
      const productExist = selectedProducts.find(
        (selected) => selected.id === product.id
      );
      const mainProduct = selectedProducts?.[0];

      if (productExist && mainProduct.id !== product.id) {
        return sendNotification({
          msg: "Product already selected",
          variant: "error",
        });
      }

      if (selectedProducts?.[0]?.id !== product.id) {
        let newProduct = { ...product };

        if (!newProduct?.selectedVariants) {
          newProduct.selectedVariants = [{ ...variant, checked: true }];
        } else {
          const _tempSelectedVariants = [...newProduct.selectedVariants];
          newProduct.selectedVariants = [
            ..._tempSelectedVariants,
            { ...variant, checked: true },
          ];
        }

        _selectedProducts[0] = newProduct;
        setSelectedProducts(_selectedProducts);
      } else {
        if (selectedProducts[0]?.selectedVariants) {
          _selectedProducts[0].selectedVariants = [
            ...selectedProducts[0].selectedVariants,
            { ...variant, checked: true },
          ];
        } else {
          _selectedProducts[0].selectedVariants = [
            { ...variant, checked: true },
          ];
        }

        setSelectedProducts(_selectedProducts);
      }
    } else {
      // Disable uncheck checkbox if only 1 variant selected
      if (selectedProducts?.[0]?.selectedVariants.length === 1)
        return sendNotification({
          msg: "Product should have min. 1 selected variant",
          variant: "warning",
        });

      const _selectedProducts = [...selectedProducts];
      _selectedProducts[0].selectedVariants =
        selectedProducts[0].selectedVariants.filter(
          (tempVariant) => tempVariant.id !== variant.id
        );

      setSelectedProducts(_selectedProducts);
    }
  };

  const handleSetVariants = (e, product, variant, isMainVariant = false) => {
    const selectedIndex = selectedProducts.findIndex(
      (element) => element.id === product.id
    );

    if (isMainVariant) return handleSetVariantsMainProduct(e, product, variant);

    if (e.target.checked === true) {
      if (selectedIndex === -1) {
        let newProduct = { ...product };

        if (!newProduct?.selectedVariants?.length) {
          newProduct.selectedVariants = [{ ...variant, checked: true }];
        } else {
          const _tempSelectedVariants = [...newProduct.selectedVariants];
          newProduct.selectedVariants = [
            ..._tempSelectedVariants,
            { ...variant, checked: true },
          ];
        }

        setSelectedProducts([...selectedProducts, newProduct]);
      } else {
        const _selectedProducts = [...selectedProducts];
        _selectedProducts[selectedIndex].selectedVariants = [
          ...selectedProducts[selectedIndex].selectedVariants,
          { ...variant, checked: true },
        ];

        setSelectedProducts(_selectedProducts);
      }
    } else {
      // Disable uncheck checkbox if only 1 variant selected
      if (selectedProducts?.[selectedIndex]?.selectedVariants.length === 1)
        return sendNotification({
          msg: "Product should have min. 1 selected variant",
          variant: "warning",
        });

      const _selectedProducts = [...selectedProducts];
      _selectedProducts[selectedIndex].selectedVariants = selectedProducts[
        selectedIndex
      ].selectedVariants.filter((tempVariant) => tempVariant.id !== variant.id);

      setSelectedProducts(_selectedProducts);
    }
  };

  const getProducts = useCallback(
    async ({ resetData = false, offset }) => {
      if (isLoadingProduct || isFetchedAll) return; // exit if still loading or no more products found

      setIsLoadingProduct(true);
      dispatch(
        fetchProductsByShopId({
          shop_id: shopData?.id,
          status: "ACTIVE",
          search,
          page: offset ?? page,
          limit: 5,
        })
      )
        .unwrap()
        .then((resProduct) => {
          // Clear all products if there is change in search query
          if (resetData) {
            setProducts([...resProduct.results]);
          } else {
            setProducts((prev) => [...prev, ...resProduct.results]);
            if (resProduct.results.length < 1) {
              setIsFetchedAll(true);
            }
            if (search) setOldSearch(search); // Sync value of oldSearch if there is search query
          }
          setPage((prev) => prev + 1);
        })
        .finally(setIsLoadingProduct(false));
    },
    [page, search]
  );

  useEffect(() => {
    if (search !== oldSearch) setPage(1); // if there is search query changes, reset page to 1
    setIsLoadingProduct(true);
    const searchTimeout = setTimeout(() => {
      getProducts({
        resetData: search !== oldSearch ? true : false,
        offset: search !== oldSearch ? 1 : null,
      });
    }, 400);
    return () => clearTimeout(searchTimeout);
  }, [search, activeStep]);

  const handleNext = () => {
    if (activeStep === 2) {
      return;
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (activeStep === 0) {
      return;
    } else {
      setActiveStep((prev) => prev - 1);
    }
  };

  const getButton = () => {
    switch (activeStep) {
      case 0:
        return [
          {
            label: "Next",
            rightIcon: <ChevronRightIcon />,
            action: handleNext,
            disabled: selectedProducts.length < 1,
          },
        ];
      case 1:
        return [
          {
            label: "Back",
            leftIcon: <ChevronLeftIcon />,
            action: handlePrevious,
          },
          {
            label: "Next",
            rightIcon: <ChevronRightIcon />,
            action: handleNext,
            disabled: selectedProducts.length < 2,
          },
        ];
      case 2:
        return [
          {
            label: "Back",
            leftIcon: <ChevronLeftIcon />,
            action: handlePrevious,
          },
        ];
      default:
        break;
    }
  };

  return (
    <FormProvider {...bundleForm}>
      <Grid container className={classes.addBundleContainer} spacing={2}>
        <Grid item md={12} xs={12}>
          <section className={classes.pageHeader}>
            <h1>Add New Bundle</h1>
          </section>
        </Grid>
        <Grid item md={12} xs={12}>
          <section className={classes.overview}>
            <div>
              <h5>Bundle Overview</h5>
              <p className={classes.textDisabled}>
                Describe your bundle like bundle name, period of the bundle and
                also the quota of your bundle.
              </p>
            </div>
            <div>
              <BundleOverview />
            </div>
          </section>
        </Grid>
        <Grid item md={12} xs={12}>
          <section className={classes.bundleForms}>
            <div className={classes.stepperContainer}>
              <Stepper activeStep={activeStep}>
                {STEPS.map((label) => {
                  const stepProps = {};
                  const labelProps = {};

                  return (
                    <Step key={label} {...stepProps}>
                      <StepLabel {...labelProps}>{label}</StepLabel>
                    </Step>
                  );
                })}
              </Stepper>
            </div>
            <div>
              <div>
                <h3>{FORM_HEADER?.[activeStep]?.title}</h3>
                <p className={classes.textDisabled}>
                  {FORM_HEADER?.[activeStep]?.subTitle}
                </p>
              </div>
            </div>
            {[0, 1].includes(activeStep) && (
              <ProductSelection
                search={search}
                handleSearch={handleSearch}
                products={products}
                selectedProducts={selectedProducts}
                activeStep={activeStep}
                handleChangeRadio={handleSetMainProduct}
                handleChangeCheckbox={handleSetAdditionalProducts}
                handleChangeVariant={handleSetVariants}
                isLoadingProduct={isLoadingProduct}
                getProducts={getProducts}
              />
            )}
            {activeStep === 2 && (
              <ProductDiscount
                selectedProducts={selectedProducts}
                setSelectedProducts={setSelectedProducts}
              />
            )}
            <div className={classes.btnHandler}>
              {getButton()?.map((button, index) => (
                <Button
                  key={index}
                  startIcon={button.leftIcon}
                  endIcon={button.rightIcon}
                  onClick={button.action}
                  disabled={button.disabled || false}
                >
                  {button.label}
                </Button>
              ))}
            </div>
          </section>
        </Grid>
        <Grid item md={12} xs={12}>
          <section className={classes.selectedProduct}>
            <div className={classes.productInfo}>
              {new Array(5).fill(" ").map((_image, index) => (
                <Tooltip
                  key={index}
                  placement="top"
                  arrow
                  title={
                    selectedProducts?.[index]?.title ?? "No product selected"
                  }
                >
                  <img
                    src={selectedProducts?.[index]?.cover_image_url ?? NoImage}
                  />
                </Tooltip>
              ))}
              <div>
                <p>Total Discount</p>
                <p>S$ {totalDiscount}</p>
              </div>
            </div>
            {activeStep === 2 && (
              <Button
                onClick={bundleForm.handleSubmit(onSubmit)}
                disabled={isLoading || Boolean(selectedProducts.length < 2)}
              >
                Create Bundle{" "}
                {isLoading && (
                  <CircularProgress
                    color="inherit"
                    size={14}
                    sx={{ marginLeft: "0.5rem" }}
                  />
                )}
              </Button>
            )}
          </section>
        </Grid>
      </Grid>
    </FormProvider>
  );
};

export default AddBundle;
