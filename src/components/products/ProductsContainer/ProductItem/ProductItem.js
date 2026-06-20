// React
import React from "react";
import numeral from "numeral";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useNotification from "../../../../hooks/useNotification";

// Helper
import { axiosInstance } from "../../../../config/api";
import { NumericFormat } from "react-number-format";
import { patchStock } from "../../../../api/products/patchStock";

// MUI
import {
  Checkbox,
  Grid,
  styled,
  Button,
  Menu,
  MenuItem,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Switch,
  Tooltip,
  Skeleton,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// Assets
import { ReactComponent as EditIcon } from "../../../../assets/icons/pen.svg";
import { ReactComponent as ViewIcon } from "../../../../assets/icons/eye.svg";
import { ReactComponent as WarningIcon } from "../../../../assets/icons/warning.svg";
import { ReactComponent as ViewSettingsIcon } from "../../../../assets/icons/show-settings.svg";
import { ReactComponent as StockIcon } from "../../../../assets/icons/cardboard.svg";
import { ReactComponent as LinkIcon } from "../../../../assets/icons/link.svg";

// Style
import classes from "./ProductItem.module.scss";

// Custom component
import ModalStockAlertProduct from "../../ModalStockAlert/ModalStockAlertProduct";
import InputTextField from "../../../../pages/Auth/Settings/components/Form/InputTextField/InputTextField";
import {
  getDiscountPriceWarningMsg,
  getDiscountStatusWarningMsg,
  getPriceWarningMsg,
} from "../../../../utils/productForm";
const FilterButton = styled(Button)({
  fontFamily: ['"Poppins"', "Roboto"].join(","),
  fontWeight: "700",
  fontSize: "10px",
  color: "#7E54F1",
  border: "1.1px solid #7E54F1",
  textTransform: "none",
  borderRadius: "5px",
  "&:hover": {
    borderColor: "#7E54F1",
  },
});

const CustomSwitch = styled((props) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(({ theme }) => ({
  width: 50,
  height: 26,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: 2,
    transitionDuration: "300ms",
    "&.Mui-disabled + .MuiSwitch-track": {
      opacity: "0.5 !important",
      backgroundColor: "#cccccc",
    },
    "&.Mui-checked": {
      transform: "translateX(24px)",
      color: "#fff",
      "&.Mui-disabled": {
        color: "#fff",
      },
      "& + .MuiSwitch-track": {
        backgroundColor: "#7e54f1",
        opacity: 1,
        border: 0,
      },
    },
    "&.Mui-focusVisible .MuiSwitch-thumb": {
      color: "#33cf4d",
      border: "6px solid #fff",
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 22,
    height: 22,
  },
  "& .MuiSwitch-track": {
    borderRadius: 26 / 2,
    backgroundColor: theme.palette.mode === "light" ? "#E9E9EA" : "#39393D",
    opacity: 1,
    transition: theme.transitions.create(["background-color"], {
      duration: 500,
    }),
  },
}));

const CustomPrice = React.forwardRef(function NumericFormatCustom(props, ref) {
  const { onChange, ...other } = props;

  return (
    <NumericFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      valueIsNumericString
      decimalScale={2}
      fixedDecimalScale
      prefix={props.placeholder}
      allowNegative={false}
    />
  );
});

const CustomStock = React.forwardRef(function NumericFormatCustom(props, ref) {
  const { onChange, ...other } = props;

  return (
    <NumericFormat
      {...other}
      getInputRef={ref}
      onValueChange={(values) => {
        onChange({
          target: {
            name: props.name,
            value: values.value,
          },
        });
      }}
      thousandSeparator
      valueIsNumericString
      allowNegative={false}
    />
  );
});

const ProductItem = ({
  item,
  index,
  handleCheckProduct,
  handleSeeProduct,
  handleShowProductSettings,
}) => {
  const navigate = useNavigate();
  const [productData, setProductData] = useState({});
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [isVariantLowStock, setIsVariantLowStock] = useState(false);
  const [isLoadingNoVariant, setIsLoadingNoVariant] = useState(false);
  const [isLoadingVariant, setIsLoadingVariant] = useState(false);
  const shopData = useSelector((store) => store.auth);
  const [_msg, sendNotification] = useNotification();
  // Manage switch product status state
  const [productStatus, setProductStatus] = useState();
  // Manage product dropdown state
  const [anchorManage, setAnchorManage] = useState(null);
  const openManage = Boolean(anchorManage);
  const handleOpenManage = (event) => {
    setAnchorManage(event.currentTarget);
  };
  const handleCloseManage = () => {
    setAnchorManage(null);
  };

  // Manage accordion state
  const [isExpanded, setIsExpanded] = useState(false);
  const handleExpandAccordion = (e, expanded) => {
    setIsExpanded(expanded);

    if (expanded) getProductData();
  };

  // Manage stock and price state
  const [mainStock, setMainStock] = useState();
  const [mainPrice, setMainPrice] = useState();
  const [mainRangePrice, setMainRangePrice] = useState(0);

  // Modal product settings
  const [openModalStockAlertProduct, setOpenModalStockAlertProduct] =
    useState(false);
  const handleOpenModalStockAlertProduct = async () => {
    await getProductData();
    setOpenModalStockAlertProduct(true);
  };
  const handleCloseModalStockAlertProduct = () =>
    setOpenModalStockAlertProduct(false);

  // Get product data
  const getProductData = async () => {
    try {
      setIsLoadingProduct(true);
      const res = await axiosInstance.get(`/products/${item.id}`);
      const status = res?.data?.status === "ACTIVE" ? true : false;

      // Check if any variant has low stock
      let isAnyLowStock = false;
      if (res.data.stock_alert_type === "PRODUCT") {
        for (let i = 0; i < res?.data?.variant_details.length; i++) {
          if (
            res.data.variant_details[i].stock <=
            res.data.variant_details[i].stock_alert_minimum_qty
          ) {
            isAnyLowStock = true;
            break;
          }
        }
      } else {
        for (let i = 0; i < res?.data?.variant_details.length; i++) {
          if (
            res.data.variant_details[i].stock <=
            shopData.shopData.stock_alert_minimum_qty
          ) {
            isAnyLowStock = true;
            break;
          }
        }
      }

      setIsVariantLowStock(isAnyLowStock);
      setProductData(res.data);
      setProductStatus(status);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingProduct(false);
    }
  };

  const handleCopyUrl = (product) => {
    const baseURL = process.env.REACT_APP_MARKETPLACE_URL;
    const shopSlug = product?.shop_slug;
    const productName = product?.slug;
    const productId = product?.id;
    const shopId = shopData?.shopData?.id;

    if (baseURL && shopSlug && productName && productId && shopId) {
      const productURL = `${baseURL}/${shopSlug}/${productName}?id=${productId}&shop_id=${shopId}`;
      navigator.clipboard.writeText(productURL);

      sendNotification({
        msg: "Product URL copied successfully",
        variant: "success",
      });
    } else {
      sendNotification({
        msg: "Unable to copy product URL. Please try again later",
        variant: "error",
      });
    }
  };

  const handleSubmitNoVariant = async (value, param, discountValue = 0) => {
    try {
      // Set loading state
      setIsLoadingNoVariant(true);

      let payload = {};

      // Remove currency from value & modify payload
      let newValue = value;
      if (param === "base_price") {
        newValue = Number(value.replace(/[^0-9.]+/g, ""));
        const newDiscountValue =
          discountValue > newValue ? newValue : discountValue;
        Object.assign(payload, {
          discount: { final_price: newDiscountValue, status: "INACTIVE" },
        });
      }

      // Set up payload
      Object.assign(payload, { [param]: newValue });

      // Check if stock available
      if (param === "stock" && value == 0)
        Object.assign(payload, { product_status: "INACTIVE" });
      if (param === "stock" && value > 0)
        Object.assign(payload, { product_status: "ACTIVE" });

      await patchStock(item.id, payload);

      sendNotification({
        msg: "Product data updated successfully",
        variant: "success",
      });

      // Refresh data
      setProductData();
      await getProductData();
    } catch (error) {
      sendNotification({
        msg: "Failed to update product data",
        variant: "error",
      });

      // Refresh data
      setProductData();
      await getProductData();
    } finally {
      setIsLoadingNoVariant(false);
    }
  };

  const handleSubmitVariant = async (
    value,
    param,
    variantId,
    discountValue = 0
  ) => {
    try {
      // Set loading state
      setIsLoadingVariant(true);

      let payload = {
        variant_id: variantId,
      };

      // Remove currency from value
      let newValue = value;
      if (param === "base_price") {
        newValue = Number(value.replace(/[^0-9.]+/g, ""));
        const newDiscountValue =
          discountValue > newValue ? newValue : discountValue;
        Object.assign(payload, {
          discount: { final_price: newDiscountValue, status: "INACTIVE" },
        });
      }

      Object.assign(payload, { [param]: newValue });

      // Check if initial value of all variant stock is 0
      if (param === "stock" && value > 0) {
        const variantStockArray = productData.variant_details.map(
          (item) => item.stock
        );
        const sumVariantStockArray = variantStockArray.reduce(
          (accumulator, currentValue) => accumulator + currentValue,
          0
        );

        // If initial value of all variant stok is 0 and new value > 0, then set product status to active
        if (sumVariantStockArray === 0) {
          payload.product_status = "ACTIVE";
        }
      }

      await patchStock(item.id, payload);

      sendNotification({
        msg: "Product variant updated successfully",
        variant: "success",
      });

      // Refresh data
      setProductData();
      await getProductData();
    } catch (error) {
      console.error(error);
      sendNotification({
        msg: "Failed to update product data",
        variant: "error",
      });

      // Refresh data
      setProductData();
      await getProductData();
    } finally {
      setIsLoadingVariant(false);
    }
  };

  // Set state on mount
  useEffect(() => {
    setValue();
  }, []); //eslint-disable-line

  // Handle set value on mount
  const setValue = () => {
    setProductStatus(item?.status === "ACTIVE" ? true : false);
    setMainStock(item?.total_stock ? item?.total_stock : "0");
    setMainPrice(
      item?.main_variant?.base_price?.$numberDecimal
        ? item?.main_variant?.base_price?.$numberDecimal
        : 0
    );

    // Get variant stocks & price
    if (item.has_variant) {
      let isAnyLowStock = false;
      if (item.stock_alert_type === "PRODUCT") {
        for (let i = 0; i < item?.variant_details.length; i++) {
          if (
            item.variant_details[i].stock <=
            item.variant_details[i].stock_alert_minimum_qty
          ) {
            isAnyLowStock = true;
            break;
          }
        }
      } else {
        for (let i = 0; i < item?.variant_details.length; i++) {
          if (
            item.variant_details[i].stock <=
            shopData.shopData.stock_alert_minimum_qty
          ) {
            isAnyLowStock = true;
            break;
          }
        }
      }

      setIsVariantLowStock(isAnyLowStock);
      setMainRangePrice(item?.price_range_string);
    } else {
      // This function absolutely can be refactored. Please do it when you have free time. :)

      let isAnyLowStock = false;
      if (item.stock_alert_type === "PRODUCT") {
        if (
          item.variant_details[0].stock <=
          item.variant_details[0].stock_alert_minimum_qty
        ) {
          isAnyLowStock = true;
        }
      } else {
        if (
          item.variant_details[0].stock <=
          shopData.shopData.stock_alert_minimum_qty
        ) {
          isAnyLowStock = true;
        }
      }

      setIsVariantLowStock(isAnyLowStock);
    }
  };

  // Handle switch product status
  const handleToggleProductStatus = async (value) => {
    try {
      let payload = {
        product_status: value ? "ACTIVE" : "INACTIVE",
      };

      await patchStock(item.id, payload);

      sendNotification({
        msg: "Product status updated successfully",
        variant: "success",
      });

      // Refresh data
      setProductData();
      await getProductData();
    } catch (error) {
      sendNotification({
        msg: "Failed to update product status",
        variant: "error",
      });

      // Refresh data
      setProductData();
      await getProductData();
    }
  };

  // Switch discount in product variant
  const handleToggleDiscount = async (
    status,
    variantId,
    basePrice,
    variantPrice = 1
  ) => {
    try {
      const discountStatus = status ? "ACTIVE" : "INACTIVE";
      const payload = {
        discount: {
          status: discountStatus,
          final_price: basePrice <= 0 ? variantPrice : basePrice,
        },
      };

      if (variantId) payload.variant_id = variantId;

      await patchStock(item.id, payload);

      sendNotification({
        msg: "Product discount updated successfully",
        variant: "success",
      });

      // Refresh data
      setProductData();
      await getProductData();
    } catch (error) {
      sendNotification({
        msg: "Unable to update product discount data",
        variant: "error",
      });
    }
  };

  const handleChangeDiscount = async (variantId, finalPrice) => {
    try {
      setIsLoadingNoVariant(true);
      const payload = {
        discount: {
          status: "ACTIVE",
          final_price: Number(finalPrice.replace(/[^0-9.]+/g, "")),
        },
      };

      if (variantId) payload.variant_id = variantId;

      await patchStock(item.id, payload);

      sendNotification({
        msg: "Product discount updated successfully",
        variant: "success",
      });

      // Refresh data
      setProductData();
      await getProductData();
      setIsLoadingNoVariant(false);
    } catch (error) {
      const err = JSON.parse(error.message);
      sendNotification({
        msg:
          err.code === 400
            ? "Discounted price should be less than base price"
            : "Unable to update product discount data",
        variant: "error",
      });
      setProductData();
      await getProductData();
      setIsLoadingNoVariant(false);
    }
  };

  const getDiscountStatus = (productData, item, isLoading) => {
    const newStatus = productData?.main_variant?.discount?.status;
    const oldStatus = item?.main_variant?.discount?.status;

    if (!newStatus) {
      return oldStatus === "ACTIVE";
    } else {
      if (isLoading) {
        return false;
      } else {
        return newStatus === "ACTIVE";
      }
    }
  };

  const getDiscountNoVariant = (productData, item, isLoading) => {
    const newDiscountPrice = productData?.main_variant?.discount?.final_price;
    const oldDiscountPrice =
      item?.main_variant?.discount?.final_price?.$numberDecimal;

    if (!newDiscountPrice) {
      return oldDiscountPrice;
    } else {
      if (isLoading) {
        return 0;
      } else {
        return newDiscountPrice;
      }
    }
  };

  return (
    <div className={classes.productContainer}>
      <table
        style={{ width: "100%", tableLayout: "fixed" }}
        className={classes.tableProduct}
      >
        <tbody>
          <tr>
            <td style={{ width: "5%" }}>
              <Checkbox
                checked={item.checked}
                onChange={(e) => handleCheckProduct(e, index)}
                sx={{
                  "&.Mui-checked": {
                    color: "#7E54F1",
                  },
                }}
              />
            </td>
            <td style={{ width: "31%" }}>
              <div className={classes.productList}>
                <Grid item md={4}>
                  <div className={classes.productImageContainer}>
                    <img
                      className={classes.productImage}
                      src={item.cover_image_url}
                      alt={item.title}
                      loading="lazy"
                    />
                  </div>
                </Grid>
                <Grid item md={8}>
                  <p
                    style={{
                      textAlign: "left",
                      wordWrap: "break-word",
                    }}
                  >
                    {item.title}
                  </p>
                  <p
                    style={{ textAlign: "left" }}
                    className={classes.productDate}
                  ></p>
                </Grid>
              </div>
            </td>
            <td style={{ width: "15%", textTransform: "capitalize" }}>
              {item?.category_tree[0]?.name}
              <br />({item.type} Product)
            </td>
            <td style={{ width: "7%", textTransform: "capitalize" }}>
              <Tooltip
                title={
                  (item?.has_active_bundle || item?.has_upcoming_bundle) &&
                  "You cannot change Product Status when Product still in Bundle Promotion"
                }
                placement="top"
                arrow
              >
                <div>
                  <CustomSwitch
                    checked={productStatus || false}
                    onChange={(e) =>
                      handleToggleProductStatus(e.target.checked)
                    }
                    disabled={
                      item?.has_active_bundle || item?.has_upcoming_bundle
                    }
                  />
                </div>
              </Tooltip>
            </td>
            <td style={{ width: "2%" }}></td>
            <td style={{ width: "6%" }}>
              <Tooltip
                title="You can change the product stock here"
                placement="top"
                arrow
                disableHoverListener={item?.has_variant}
              >
                <div>
                  <InputTextField
                    disabled={
                      item?.has_variant ||
                      item?.has_active_bundle ||
                      item?.has_upcoming_bundle
                    }
                    value={
                      !productData?.total_stock &&
                      productData?.total_stock !== 0
                        ? isLoadingNoVariant || isLoadingVariant
                          ? ""
                          : mainStock
                        : productData.total_stock
                    }
                    inputComponent={CustomStock}
                    onKeyDown={(e) => {
                      if (e.code === "Enter" || e.code === "NumpadEnter")
                        e.target.blur();
                    }}
                    onBlur={(e) => {
                      if (e.code === "Enter" || e.code === "NumpadEnter")
                        return;
                      handleSubmitNoVariant(
                        numeral(e.target.value).value(),
                        "stock"
                      );
                    }}
                  />
                </div>
              </Tooltip>
            </td>
            <td style={{ width: "2%" }}>
              {isVariantLowStock && (
                <Tooltip
                  title="This product is low on stock!"
                  placement="bottom"
                  arrow
                >
                  <WarningIcon />
                </Tooltip>
              )}
            </td>
            <td style={{ width: "14%", paddingLeft: "10px" }}>
              {item?.has_variant ? (
                <InputTextField
                  value={
                    !productData?.price_range_string
                      ? isLoadingVariant
                        ? ""
                        : mainRangePrice
                      : productData.price_range_string
                  }
                  disabled
                />
              ) : (
                <Tooltip
                  title={getPriceWarningMsg({
                    isDiscount: getDiscountStatus(
                      productData,
                      item,
                      isLoadingNoVariant
                    ),
                    isBundle:
                      item?.has_active_bundle || item?.has_upcoming_bundle,
                  })}
                  placement="top"
                  arrow
                >
                  <div>
                    <InputTextField
                      value={
                        !productData?.main_variant?.base_price
                          ? isLoadingNoVariant
                            ? ""
                            : mainPrice
                          : productData.main_variant?.base_price
                      }
                      inputComponent={CustomPrice}
                      placeholder={item?.main_variant?.currency?.symbol}
                      onKeyDown={(e) => {
                        if (e.code === "Enter" || e.code === "NumpadEnter")
                          e.target.blur();
                      }}
                      onBlur={(e) =>
                        handleSubmitNoVariant(
                          e.target.value,
                          "base_price",
                          productData?.main_variant?.discount?.final_price ??
                            item?.main_variant?.discount.final_price
                              ?.$numberDecimal
                        )
                      }
                      disabled={
                        getDiscountStatus(
                          productData,
                          item,
                          isLoadingNoVariant
                        ) ||
                        item?.has_active_bundle ||
                        item?.has_upcoming_bundle
                      }
                    />
                  </div>
                </Tooltip>
              )}
            </td>
            <td style={{ width: "9%" }}>
              {!item?.has_variant && (
                <div className={classes.discount}>
                  <Tooltip
                    title={getDiscountStatusWarningMsg({
                      isBundle:
                        item?.has_active_bundle || item?.has_upcoming_bundle,
                    })}
                    placement="top"
                    arrow
                  >
                    <div>
                      <CustomSwitch
                        checked={getDiscountStatus(
                          productData,
                          item,
                          isLoadingNoVariant
                        )}
                        onChange={(e) =>
                          handleToggleDiscount(
                            e.target.checked,
                            null,
                            productData?.main_variant?.discount?.final_price ??
                              item?.main_variant?.discount.final_price
                                ?.$numberDecimal
                          )
                        }
                        disabled={
                          item?.has_active_bundle || item?.has_upcoming_bundle
                        }
                      />
                    </div>
                  </Tooltip>
                  {getDiscountStatus(productData, item, isLoadingNoVariant) && (
                    <Tooltip
                      title={getDiscountPriceWarningMsg({
                        isBundle:
                          item?.has_active_bundle || item?.has_upcoming_bundle,
                      })}
                      placement="bottom"
                      arrow
                    >
                      <div>
                        <InputTextField
                          value={getDiscountNoVariant(
                            productData,
                            item,
                            isLoadingNoVariant
                          )}
                          inputComponent={CustomPrice}
                          placeholder={item?.main_variant?.currency?.symbol}
                          onKeyDown={(e) => {
                            if (e.code === "Enter" || e.code === "NumpadEnter")
                              e.target.blur();
                          }}
                          onBlur={(e) =>
                            handleChangeDiscount(null, e.target.value)
                          }
                          disabled={
                            item?.has_active_bundle || item?.has_upcoming_bundle
                          }
                        />
                      </div>
                    </Tooltip>
                  )}
                </div>
              )}
            </td>
            <td
              style={{
                width: "9%",
                padding: "0 10px",
                boxSizing: "border-box",
              }}
            >
              <div className={classes.actionGroupBtn}>
                <FilterButton
                  id={item.id}
                  variant="outlined"
                  endIcon={<ExpandMoreIcon />}
                  onClick={handleOpenManage}
                >
                  Manage
                </FilterButton>
                <Menu
                  anchorEl={anchorManage}
                  open={openManage}
                  onClose={handleCloseManage}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                  }}
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  PaperProps={{
                    style: {
                      boxShadow:
                        "0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  <MenuItem
                    onClick={() => {
                      navigate(`edit/${item.type}/${item.id}`);
                      handleCloseManage();
                    }}
                    disabled={
                      item?.has_active_bundle || item?.has_upcoming_bundle
                    }
                  >
                    <div className={classes.menuListItem}>
                      <EditIcon />
                      <p>Edit Product</p>
                    </div>
                  </MenuItem>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      handleSeeProduct(item.id);
                      handleCloseManage();
                    }}
                  >
                    <div className={classes.menuListItem}>
                      <ViewIcon />
                      <p>See Product Preview</p>
                    </div>
                  </MenuItem>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      handleOpenModalStockAlertProduct();
                      handleCloseManage();
                    }}
                  >
                    <div className={classes.menuListItem}>
                      <StockIcon />
                      <p>Edit Stock Alert</p>
                    </div>
                  </MenuItem>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      handleCopyUrl(item);
                      handleCloseManage();
                    }}
                  >
                    <div className={classes.menuListItem}>
                      <LinkIcon />
                      <p>Copy Product URL</p>
                    </div>
                  </MenuItem>
                  <Divider />
                  <MenuItem
                    onClick={() => {
                      handleShowProductSettings(item);
                      handleCloseManage();
                    }}
                  >
                    <div className={classes.menuListItem}>
                      <ViewSettingsIcon />
                      <p>View Product Settings</p>
                    </div>
                  </MenuItem>
                </Menu>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      {item.has_variant && (
        <div
          style={{
            marginRight: "1em",
            marginLeft: "10em",
            marginBottom: "1em",
          }}
        >
          <Accordion
            expanded={isExpanded}
            elevation={0}
            onChange={handleExpandAccordion}
            sx={{ border: "1px solid #E0E0E0", borderRadius: "5px" }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <p className={classes.accordionTitle}>
                See Product Variant Details
              </p>
            </AccordionSummary>
            {isLoadingProduct ? (
              <AccordionDetails>
                {new Array(item?.variant_details.length)
                  .fill(" ")
                  .map((item, indx) => (
                    <div key={indx} className={classes.containerSkeleton}>
                      <Skeleton
                        className={classes.skeleton}
                        variant="rounded"
                      />
                    </div>
                  ))}
              </AccordionDetails>
            ) : (
              <AccordionDetails sx={{ borderTop: "1px solid #E0E0E0" }}>
                <table className={classes.tableVariant}>
                  <tbody>
                    {productData?.variant_details?.map((val, idx) => (
                      <tr key={idx}>
                        <td style={{ width: "53%" }}>
                          <div className={classes.variantImageContainer}>
                            {val.image_url ? (
                              <img
                                className={classes.variantImage}
                                src={val.image_url}
                                alt={val.title}
                                loading="lazy"
                              />
                            ) : (
                              <div className={classes.noImage}>
                                No product photo
                              </div>
                            )}
                            <p>{val.title}</p>
                          </div>
                        </td>
                        <td style={{ width: "8%" }}>
                          <Tooltip
                            title="You can change the product stock here"
                            placement="top"
                            arrow
                          >
                            <div>
                              <InputTextField
                                value={val.stock}
                                inputComponent={CustomStock}
                                onKeyDown={(e) => {
                                  if (
                                    e.code === "Enter" ||
                                    e.code === "NumpadEnter"
                                  )
                                    e.target.blur();
                                }}
                                onBlur={(e) =>
                                  handleSubmitVariant(
                                    numeral(e.target.value).value(),
                                    "stock",
                                    val.id
                                  )
                                }
                              />
                            </div>
                          </Tooltip>
                        </td>
                        <td style={{ width: "3%" }}>
                          {(productData
                            ? productData?.variant_details[idx]?.stock
                            : val.stock) <=
                            (productData?.stock_alert_type
                              ? productData.stock_alert_type === "PRODUCT"
                                ? val.stock_alert_minimum_qty
                                : shopData.shopData.stock_alert_minimum_qty
                              : val.stock_alert_minimum_qty) && (
                            <Tooltip
                              title="This product is low on stock!"
                              placement="bottom"
                              arrow
                            >
                              <WarningIcon />
                            </Tooltip>
                          )}
                        </td>
                        <td style={{ width: "2%" }}></td>
                        <td style={{ width: "10%" }}>
                          <Tooltip
                            title={getPriceWarningMsg({
                              isDiscount: val?.discount?.status === "ACTIVE",
                              isBundle:
                                item?.has_active_bundle ||
                                item?.has_upcoming_bundle,
                            })}
                            placement="top"
                            arrow
                          >
                            <div>
                              <InputTextField
                                value={val.base_price}
                                inputComponent={CustomPrice}
                                placeholder={
                                  item?.main_variant?.currency?.symbol
                                }
                                onKeyDown={(e) => {
                                  if (
                                    e.code === "Enter" ||
                                    e.code === "NumpadEnter"
                                  )
                                    e.target.blur();
                                }}
                                onBlur={(e) =>
                                  handleSubmitVariant(
                                    e.target.value,
                                    "base_price",
                                    val.id,
                                    val?.discount?.final_price
                                  )
                                }
                                disabled={
                                  val?.discount?.status === "ACTIVE" ||
                                  item?.has_active_bundle ||
                                  item?.has_upcoming_bundle
                                }
                              />
                            </div>
                          </Tooltip>
                        </td>
                        <td style={{ width: "3%" }}></td>
                        <td style={{ width: "10%" }}>
                          <div className={classes.discount}>
                            <Tooltip
                              title={getDiscountStatusWarningMsg({
                                isBundle:
                                  item?.has_active_bundle ||
                                  item?.has_upcoming_bundle,
                              })}
                              placement="top"
                              arrow
                            >
                              <div>
                                <CustomSwitch
                                  checked={
                                    val?.discount?.status === "ACTIVE" || false
                                  }
                                  onChange={(e) =>
                                    handleToggleDiscount(
                                      e.target.checked,
                                      val.id,
                                      val?.discount?.final_price,
                                      val?.price
                                    )
                                  }
                                  disabled={
                                    item?.has_active_bundle ||
                                    item?.has_upcoming_bundle
                                  }
                                />
                              </div>
                            </Tooltip>
                            {val?.discount?.status === "ACTIVE" && (
                              <Tooltip
                                title={getDiscountPriceWarningMsg({
                                  isBundle:
                                    item?.has_active_bundle ||
                                    item?.has_upcoming_bundle,
                                })}
                                placement="bottom"
                                arrow
                              >
                                <div>
                                  <InputTextField
                                    value={val?.discount?.final_price || 0}
                                    inputComponent={CustomPrice}
                                    placeholder={
                                      item?.main_variant?.currency?.symbol
                                    }
                                    onKeyDown={(e) => {
                                      if (
                                        e.code === "Enter" ||
                                        e.code === "NumpadEnter"
                                      )
                                        e.target.blur();
                                    }}
                                    onBlur={(e) =>
                                      handleChangeDiscount(
                                        val.id,
                                        e.target.value
                                      )
                                    }
                                    disabled={
                                      item?.has_active_bundle ||
                                      item?.has_upcoming_bundle
                                    }
                                  />
                                </div>
                              </Tooltip>
                            )}
                          </div>
                        </td>
                        <td style={{ width: "6%" }}>
                          {val.is_main && (
                            <p className={classes.mainVariantText}>
                              Main Variant
                            </p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </AccordionDetails>
            )}
          </Accordion>
        </div>
      )}
      <ModalStockAlertProduct
        open={openModalStockAlertProduct}
        handleClose={handleCloseModalStockAlertProduct}
        productData={productData}
        getProductData={getProductData}
      />
    </div>
  );
};

export default ProductItem;
