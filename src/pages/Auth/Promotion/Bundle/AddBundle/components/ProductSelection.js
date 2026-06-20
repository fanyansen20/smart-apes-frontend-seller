// React
import { useState, Fragment, useEffect, useRef } from "react";

// MUI
import {
  Grid,
  InputAdornment,
  Radio,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// Styles
import classes from "../AddBundle.module.scss";

// Components
import InputTextField from "../../../../../../components/form/InputTextField/InputTextField";
import BlueCheckBox from "../../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";

const ProductSelection = ({
  search,
  handleSearch,
  activeStep,
  products,
  selectedProducts,
  handleChangeRadio,
  handleChangeCheckbox,
  handleChangeVariant,
  // isLoadingProduct,
  getProducts,
}) => {
  const loadMoreRef = useRef(null);
  const firstRender = useRef(true);
  const [isExpanded, setIsExpanded] = useState([]);
  const handleExpandAccordion = (e, productId) => {
    if (isExpanded.includes(productId)) {
      const _isExpanded = isExpanded.filter((id) => id !== productId);
      setIsExpanded(_isExpanded);
    } else {
      setIsExpanded([...isExpanded, productId]);
    }
  };

  const getCheckedMainProduct = (productId) => {
    if (productId === selectedProducts?.[0]?.id) {
      return true;
    } else {
      return false;
    }
  };

  const getCheckedProduct = (productId) => {
    const productSelected = selectedProducts?.find(
      (item) => item.id === productId
    );

    if (productSelected) return true;

    return false;
  };

  const getCheckedVariant = (productId, variantId) => {
    const mainProduct = selectedProducts?.[0];
    // if step is main product selection and product is not main product, set to false
    if (activeStep === 0 && mainProduct?.id !== productId) return false;

    const productSelected = selectedProducts?.find(
      (item) => item.id === productId
    );

    if (!productSelected) {
      return false;
    }

    const variantSelected = productSelected?.selectedVariants?.find(
      (item) => item.id === variantId
    );

    if (variantSelected) {
      return variantSelected.checked;
    } else return false;
  };

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !firstRender.current)
        getProducts({ resetData: false });
    });

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [loadMoreRef, getProducts]);

  return (
    <div className={classes.productContainer}>
      <Grid container rowSpacing={1}>
        <Grid item md={4} xs={12}>
          <div className={classes.inputWrapper}>
            <InputTextField
              value={search}
              handleChange={(e) => handleSearch(e.target.value)}
              placeholder="Search product name here"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </div>
        </Grid>
        <Grid item md={12} xs={12}>
          <div className={classes.productHeader}>
            <p></p>
            <p>Product Name</p>
            <p>Price</p>
            <p>Stock</p>
          </div>
          <div className={classes.productItemContainer}>
            {products?.length > 0 ? (
              <Fragment>
                {products?.map((product, indexProduct) => (
                  <Fragment key={indexProduct}>
                    <div className={classes.productItem}>
                      <div className={classes.selection}>
                        {activeStep === 0 ? (
                          <Radio
                            checked={getCheckedMainProduct(product.id)}
                            onChange={(e) => handleChangeRadio(e, product)}
                            size="small"
                            sx={{
                              "&, &.Mui-checked": {
                                color: "#7e54f1",
                              },
                            }}
                          />
                        ) : (
                          <BlueCheckBox
                            checked={getCheckedProduct(product.id) || false}
                            onChange={(e) => handleChangeCheckbox(e, product)}
                            disabled={selectedProducts?.[0]?.id === product?.id}
                          />
                        )}
                      </div>
                      <div className={classes.productName}>
                        <img src={product?.cover_image_url} alt="product" />
                        <p>{product?.title}</p>
                      </div>
                      <div>{product?.price_range_string}</div>
                      <div>{product?.total_stock}</div>
                      <div className={classes.info}>
                        {activeStep !== 0 &&
                        selectedProducts?.[0]?.id === product.id
                          ? "Main Product"
                          : ""}
                      </div>
                      {product?.variant_details?.length > 1 && (
                        <div className={classes.expansion}>
                          <Accordion
                            expanded={isExpanded.includes(product?.id)}
                            elevation={0}
                            onChange={(e) =>
                              handleExpandAccordion(e, product?.id)
                            }
                            sx={{
                              border: "1px solid #bcc2ce",
                              borderRadius: "8px",
                              padding: 0,
                            }}
                          >
                            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                              <p className={classes.accordionTitle}>
                                Product Variant (
                                {product?.variant_details?.length || 0})
                              </p>
                            </AccordionSummary>
                            <AccordionDetails
                              sx={{ borderTop: "1px solid #E0E0E0" }}
                            >
                              {product?.variant_details?.map(
                                (variant, indexVariant) => (
                                  <div
                                    key={indexVariant}
                                    className={classes.variantItem}
                                  >
                                    <div>
                                      <BlueCheckBox
                                        checked={getCheckedVariant(
                                          product.id,
                                          variant.id
                                        )}
                                        onChange={(e) => {
                                          if (activeStep === 0) {
                                            handleChangeVariant(
                                              e,
                                              product,
                                              variant,
                                              true
                                            );
                                          } else {
                                            handleChangeVariant(
                                              e,
                                              product,
                                              variant
                                            );
                                          }
                                        }}
                                        disabled={
                                          product?.id ===
                                            selectedProducts?.[0]?.id &&
                                          activeStep !== 0
                                        }
                                      />
                                    </div>
                                    <div className={classes.productInfo}>
                                      {variant.image_url ? (
                                        <img
                                          className={classes.variantImage}
                                          src={variant?.image_url}
                                          alt={variant?.title}
                                          loading="lazy"
                                        />
                                      ) : (
                                        <div className={classes.noImage}>
                                          No product photo
                                        </div>
                                      )}
                                      <p>{variant?.title}</p>
                                    </div>
                                    <div>{variant?.base_price_string}</div>
                                    <div>{variant?.stock}</div>
                                  </div>
                                )
                              )}
                            </AccordionDetails>
                          </Accordion>
                        </div>
                      )}
                    </div>
                    <hr />
                  </Fragment>
                ))}
              </Fragment>
            ) : (
              <p className={classes.noProduct}>Products not found</p>
            )}
            <div ref={loadMoreRef} className={classes.loadMore}></div>
          </div>
        </Grid>
      </Grid>
    </div>
  );
};

export default ProductSelection;
