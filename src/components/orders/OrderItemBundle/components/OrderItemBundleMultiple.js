// React
import moment from "moment";
import { useState } from "react";
import useModal from "../../../../hooks/useModal";

// MUI
import { Grid } from "@mui/material";

// Components
import BlueCheckBox from "../../../checkbox/BlueCheckBox/BlueCheckBox";
import CardFooterSplitOrder from "../../OrderItem/components/CardFooterSplitOrder";
import ResponseElement from "../../OrderItem/components/ResponseElement";
import OrderWarning from "../../OrderWarning/OrderWarning";
import ModalBundleDetails from "./ModalBundleDetails";

// Assets
import BundleIcon from "../../../../assets/icons/bundle-icon.svg";
import ProfileIcon from "../../../../assets/icons/profile.svg";
import TimeIcon from "../../../../assets/icons/time-circle.svg";

// Styles
import classes from "../OrderItemBundle.module.scss";

const OrderItemBundleMultiple = ({ bundleData, orderItemBundleProps }) => {
  const [selectedBundle, setSelectedBundle] = useState({});
  const [openBundleDetails, handleOpenBundleDetails, handleCloseBundleDetails] =
    useModal();

  const handleSeeDetails = (bundleIdx) => {
    setSelectedBundle(bundleData?.[bundleIdx]);
    handleOpenBundleDetails();
  };

  const {
    id,
    isCheckboxAvailable,
    isSlaBreach,
    isSlaToBreach,
    bulkOrderIds,
    handleCheckOrderItem,
    handleOpenModalRespond,
    handleProceed,
    status,
    sub_status,
    processing,
    status_history,
    PROCESSING_STATE,
    responseDeadline,
    getProceedDeadline,
    orderState,
    orderDetail,
    customer,
    delivery,
    delivery_info,
    deliveryFee,
    totalPriceAmount,
    totalPriceItem,
    openPrice,
    anchorPrice,
    handleOpenPrice,
    handleClosePrice,
    handleClickDropdown,
    open,
    anchorEl,
    handleCloseDropdown,
    cancellation,
    subOrders,
    isDownloadingLabel,
    getDropdownMenu,
  } = orderItemBundleProps;

  const cardSplitOrderData = {
    customerAddress: customer?.address,
    deliveryService: delivery,
    grandTotal: totalPriceAmount,
    totalPriceItem,
    deliveryFee,
    isShopFleet: delivery_info?.is_using_shop_fleet,
    anchorPrice,
    openPrice,
    handleOpenPrice,
    handleClosePrice,
    anchorEl,
    open,
    handleClickDropdown,
    handleCloseDropdown,
    getDropdownMenu,
    handleProceed,
    isDownloadingLabel,
  };

  return (
    <div className={classes.container}>
      <div className={classes.notch}></div>
      <div className={classes.cardHeader}>
        <div className={classes.cardHeaderLeft}>
          {isCheckboxAvailable && (
            <BlueCheckBox
              checked={bulkOrderIds?.includes(id)}
              onChange={(e) => handleCheckOrderItem(e, id)}
            />
          )}
          <p style={{ alignItems: "baseline" }}>
            <span
              className={`${classes.orderState} ${
                classes[`orderState__${status}`]
              } `}
            >
              {orderState}
            </span>
            <span className={classes.text}>-</span>
            <span className={classes.orderNo}>{orderDetail.no}</span>
          </p>
          <p>
            <img src={ProfileIcon} alt="profile" />
            <span className={classes.text}>{customer.name}</span>
          </p>
          <p>
            <img src={TimeIcon} alt="time" />
            <span className={classes.text}>
              {moment(orderDetail.date).format("D MMMM YYYY. HH:mm")}
            </span>
          </p>
        </div>
        <div className={classes.cardHeaderRight}>
          <ResponseElement
            status={status}
            subStatus={sub_status}
            data={responseDeadline}
            cancellation={cancellation}
            respondCancelAction={handleOpenModalRespond}
          />
        </div>
      </div>
      <div className={classes.cardContent}>
        {isSlaToBreach() && (
          <OrderWarning
            content={
              <p>{`SLA is about to Breach, please proceed the order before ${getProceedDeadline()}`}</p>
            }
            type="error"
            length={6}
          />
        )}
        {isSlaBreach() && (
          <OrderWarning
            content={
              <p>{`SLA breached, your order has been cancelled by system on ${moment(
                status_history?.[status_history?.length - 1]?.created_at
              ).format("D MMMM YYYY")}`}</p>
            }
            type="error"
            length={6}
          />
        )}
        <Grid container columnSpacing={3} rowSpacing={2}>
          <Grid item xs={12}>
            <CardFooterSplitOrder
              id={id}
              status={status}
              subStatus={sub_status}
              processingStatus={processing?.processing_status}
              processingState={PROCESSING_STATE}
              subOrders={subOrders}
              cardSplitOrderData={cardSplitOrderData}
            />
          </Grid>
          {bundleData?.map((bundle, bundleIdx) => (
            <Grid key={bundle?.bundle_id} item md={4}>
              <div className={classes.productContainer}>
                <div className={classes.bundleName}>
                  <img src={BundleIcon} alt="bundle" />
                  <p className={classes.productName}>{bundle?.name}</p>
                </div>
                <div className={classes.productInfo}>
                  <img
                    className={classes.productImage}
                    src={bundle?.items?.[0]?.image_url_500}
                    alt="Product"
                  />
                  <div>
                    <p className={classes.productName}>
                      <span>{bundle?.items?.[0]?.title}</span>
                      {`(+${bundle?.items?.length - 1} more)`}
                    </p>
                    <p
                      className={classes.actionViewOther}
                      onClick={() => handleSeeDetails(bundleIdx)}
                    >
                      See Details
                    </p>
                  </div>
                </div>
              </div>
            </Grid>
          ))}
        </Grid>
      </div>
      <ModalBundleDetails
        openModal={openBundleDetails}
        handleCloseModal={handleCloseBundleDetails}
        bundleData={selectedBundle}
      />
    </div>
  );
};

export default OrderItemBundleMultiple;
