// React
import { useState, useEffect, forwardRef, Fragment } from "react";
import { useParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { NumericFormat } from "react-number-format";
import { useForm, FormProvider } from "react-hook-form";
import useNotification from "../../../../../hooks/useNotification";
import moment from "moment";

// Helpers
import { getBundleDetails } from "../../../../../api/bundle/getBundleDetails";
import { cancelBundle } from "../../../../../api/bundle/cancelBundle";

// MUI
import { Grid, Button } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import CancelIcon from "@mui/icons-material/Cancel";

// Assets
import { ReactComponent as ShareIcon } from "../../../../../assets/icons/share.svg";

// Components
import BundleDetailsWithoutVariant from "./components/BundleDetailsWithoutVariant";
import BundleDetailsWithVariant from "./components/BundleDetailsWithVariant";
import ModalConfirm from "../Modal/ModalConfirm";
import ModalShareLink from "../../../../../components/modal/ModalShareLink/ModalShareLink";

// Styles
import classes from "./BundleDetails.module.scss";

export const CustomPrice = forwardRef(function NumericFormatCustom(props, ref) {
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

export const CustomStock = forwardRef(function NumericFormatCustom(props, ref) {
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

const BundleDetails = () => {
  const params = useParams();
  const [bundle, setBundle] = useState();
  const [totalDiscount, setTotalDiscount] = useState("0");
  const [_msg, sendNotification] = useNotification();
  const [openModalConfirm, setOpenModalConfirm] = useState(false);
  const handleOpenModal = () => setOpenModalConfirm(true);
  const handleCloseModal = () => setOpenModalConfirm(false);

  const [openModalShare, setOpenModalShare] = useState(false);
  const handleOpenModalShare = () => setOpenModalShare(true);
  const handleCloseModalShare = () => setOpenModalShare(false);

  const handleCancelBundle = async () => {
    await cancelBundle(bundle.id)
      .then(() => {
        handleCloseModal();
        getBundle();
        sendNotification({
          msg: "Bundle successfully canceled",
          variant: "success",
        });
      })
      .catch(() => {
        sendNotification({
          msg: "Unable to cancel bundle",
          variant: "error",
        });
      });
  };

  const getBundle = async () => {
    try {
      const bundleData = await getBundleDetails(params?.bundleId);

      const getTotalStock = (variants) => {
        return variants.reduce((acc, variant) => acc + variant.stock, 0);
      };

      const getPriceRange = (product) => {
        let basePrices = [];
        product?.forEach((variant) => {
          basePrices.push(variant.base_price);
        });

        basePrices.sort((a, b) => a - b);
        const lowestPrice = basePrices[0];
        const highestPrice = basePrices[basePrices.length - 1];

        if (lowestPrice === highestPrice) {
          return "S$" + lowestPrice;
        } else {
          return `S$${lowestPrice} - S$${highestPrice}`;
        }
      };

      const getBundleTitle = (bundleItem) => {
        if (bundleItem?.variant_details?.length > 1) {
          return bundleItem?.name;
        } else {
          return (
            bundleItem?.name +
            `${
              bundleItem?.variant_details?.[0]?.variant_title
                ? " - " + bundleItem?.variant_details?.[0]?.variant_title
                : ""
            }`
          );
        }
      };

      const modifiedBundle = {
        ...bundleData?.data,
        qty: bundleData?.data?.total_quota,
        items: bundleData?.data?.items?.map((bundleItem) => ({
          ...bundleItem,
          title: getBundleTitle(bundleItem),
          price_range_string: getPriceRange(bundleItem?.variant_details),
          qty: bundleItem?.qty,
          total_stock: getTotalStock(bundleItem?.variant_details),
        })),
      };

      getDiscountRange(modifiedBundle);
      setBundle(modifiedBundle);
    } catch (error) {
      console.error(error);
    }
  };

  const getDiscountRange = (bundleData) => {
    let discountValues = [];
    bundleData?.items?.forEach((product) => {
      product?.variant_details?.forEach((variant) => {
        const discountValue =
          variant?.base_price - variant?.discount_final_price;
        discountValues.push(discountValue);
      });
    });

    if (discountValues.length > 0) {
      const discountArray = discountValues
        .filter((discount) => discount > 0)
        .sort((a, b) => a - b);

      if (discountArray.length === 1) {
        return setTotalDiscount(`${discountArray[0].toFixed(2)}`);
      }

      return setTotalDiscount(
        `${discountArray[0].toFixed(2)} - ${discountArray[
          discountArray.length - 1
        ].toFixed(2)}`
      );
    }

    return setTotalDiscount("0.00");
  };

  const bundleForm = useForm({
    mode: "all",
  });

  useEffect(() => {
    getBundle();
  }, []);

  return (
    <FormProvider {...bundleForm}>
      <Grid container className={classes.bundleDetailsContainer} spacing={2}>
        <Grid item md={12} xs={12}>
          <section className={classes.pageHeader}>
            <h1>Bundle Details</h1>
            <Link to={`/promotion`}>
              <Button startIcon={<ChevronLeftIcon />}>
                Back to Bundle List
              </Button>
            </Link>
          </section>
        </Grid>
        <Grid item md={12} xs={12}>
          <section className={classes.bundleOverview}>
            <div>
              <h3>{bundle?.name}</h3>
              <h5>
                {moment(bundle?.start_date).format("D MMMM YYYY HH:mm")} -{" "}
                {moment(bundle?.end_date).format("D MMMM YYYY HH:mm")}
              </h5>
            </div>
            <div>
              <Button onClick={handleOpenModalShare} startIcon={<ShareIcon />}>
                Share
              </Button>
              {bundle?.status !== "ENDED" && (
                <Button
                  onClick={handleOpenModal}
                  startIcon={<CancelIcon fontSize="inherit" />}
                >
                  Cancel the Bundle
                </Button>
              )}
            </div>
          </section>
        </Grid>
        <Grid item md={12} xs={12}>
          <section className={classes.bundleDetails}>
            <div>
              <h3>Bundle Details</h3>
              <h5>List of the product inside the bundle</h5>
            </div>
            <div className={classes.bundleTable}>
              <div className={classes.bundleHead}>
                <div>Product Name</div>
                <div>Price</div>
                <div>Discount Price</div>
                <div>% Discount</div>
                <div>Quantity</div>
                <div>Stock</div>
              </div>
              {bundle?.items?.map((bundleItem, index) => {
                if (bundleItem?.variant_details?.length > 1) {
                  return (
                    <Fragment key={index}>
                      <BundleDetailsWithVariant
                        indexProduct={index}
                        bundle={bundleItem}
                        detailsView
                      />
                      <hr />
                    </Fragment>
                  );
                } else {
                  return (
                    <Fragment key={index}>
                      <BundleDetailsWithoutVariant
                        indexProduct={index}
                        bundle={bundleItem}
                        detailsView
                      />
                      <hr />
                    </Fragment>
                  );
                }
              })}
            </div>
          </section>
        </Grid>
        <Grid item md={12} xs={12}>
          <section className={classes.bundleSummary}>
            {bundle?.items?.map((bundleItem, index) => (
              <img key={index} src={bundleItem?.cover_image_url} />
            ))}
            <div>
              <p>Total Discount</p>
              <p>S$ {totalDiscount}</p>
            </div>
          </section>
        </Grid>
      </Grid>
      <ModalConfirm
        openModalConfirm={openModalConfirm}
        handleCloseModalConfirm={handleCloseModal}
        actionConfirm={handleCancelBundle}
        type="CANCEL"
      />
      <ModalShareLink
        openModal={openModalShare}
        handleCloseModal={handleCloseModalShare}
        modalTitle="Share Bundle"
        itemImage={bundle?.items?.[0]?.cover_image_url}
        itemTitle={bundle?.name}
        itemLink={`${process.env.REACT_APP_MARKETPLACE_URL}/bundles/${bundle?.items?.[0]?.product_id}`}
      />
    </FormProvider>
  );
};

export default BundleDetails;
