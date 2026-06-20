// React
import { useState } from "react";

// MUI
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { Grid } from "@mui/material";

// Style
import classes from "./OrderItem.module.scss";

// Constant
import { ORDER_STATE } from "../constant/orderItemConstant";

// Components
import ModalDeliveryProof from "../ModalDeliveryProof/ModalDeliveryProof";
import ModalOrderSplitDetails from "../ModalOrderDetails/ModalOrderSplitDetails";

/**
 * @param {{
 * orderData: object
 * orderState: string
 * subOrder: object
 * status: string
 * deliveryData: object
 * }} props
 * @returns {JSX.Element}
 */
const OrderItemSplit = ({
  orderData,
  orderState,
  subOrder,
  status,
  deliveryData,
}) => {
  const [expandProductSplit, setExpandProductSplit] = useState(false);

  const getOrderStatusText = () => {
    const excludedStatus = [
      "PENDING",
      "PROCESSING",
      "EXPIRED",
      "ORDER_COMPLETE",
      "ORDER_DISPUTED",
    ];
    if (excludedStatus.includes(status)) return orderState;

    return ORDER_STATE?.[subOrder?.status] || orderState;
  };

  // Handle expand view products
  const handleViewMoreSplit = () => {
    setExpandProductSplit((current) => !current);
  };

  // Modal see order split details
  const [openModalOrderSplitDetails, setOpenModalOrderSplitDetails] =
    useState(false);
  const handleOpenModalOrderSplitDetails = () =>
    setOpenModalOrderSplitDetails(true);
  const handleCloseModalOrderSplitDetails = () =>
    setOpenModalOrderSplitDetails(false);

  // Modal delivery proof state
  const [openModalProof, setOpenModalProof] = useState(false);
  const handleOpenModalProof = () => setOpenModalProof(true);
  const handleCloseModalProof = () => setOpenModalProof(false);

  return (
    <div className={classes.container}>
      <div className={`${classes.cardHeader} ${classes.noBorder}`}>
        <div className={classes.cardHeaderLeft}>
          <p style={{ alignItems: "baseline" }}>
            <span
              className={`${classes.orderState} ${
                classes[`orderState__${status}`]
              } `}
            >
              {getOrderStatusText()}
            </span>
            <span className={classes.text}>-</span>
            <span className={classes.orderNo}>{subOrder.ref_code}</span>
          </p>
        </div>
      </div>
      <div className={classes.cardContent}>
        <Grid container>
          <Grid item md={4}>
            {expandProductSplit ? (
              subOrder?.delivery_order?.items?.map((deliveryItem, index) => (
                <div key={index} className={classes.productContainer}>
                  <img
                    className={classes.productImage}
                    src={deliveryItem?.productData?.image_url}
                    alt="Product"
                  />
                  <div>
                    <p className={classes.productName}>
                      {deliveryItem?.productData?.title}
                    </p>
                    <div className={classes.priceContainer}>
                      <p className={classes.productPrice}>
                        Quantity: {deliveryItem.qty}
                      </p>
                    </div>
                    <p className={classes.note}>
                      Note: {`"${deliveryItem?.notes}"`}
                    </p>
                    {index === subOrder?.delivery_order?.items.length - 1 && (
                      <p
                        className={classes.actionViewOther}
                        onClick={handleViewMoreSplit}
                      >
                        See Less
                        <KeyboardArrowUpIcon />
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className={classes.productContainer}>
                <img
                  className={classes.productImage}
                  src={
                    subOrder?.delivery_order?.items[0].productData?.image_url
                  }
                  alt="Product"
                />
                <div>
                  <p className={classes.productName}>
                    {subOrder?.delivery_order?.items[0].productData.title}
                  </p>
                  <div className={classes.priceContainer}>
                    <p className={classes.productPrice}>
                      Quantity: {subOrder?.delivery_order?.items[0].qty}
                    </p>
                  </div>
                  <p className={classes.note}>
                    Note: {`"${subOrder?.delivery_order?.items[0]?.notes}"`}
                  </p>
                  {subOrder?.delivery_order?.items.length > 1 && (
                    <p
                      className={classes.actionViewOther}
                      onClick={handleViewMoreSplit}
                    >
                      See {subOrder?.delivery_order?.items.length - 1} others
                      products <KeyboardArrowDownIcon />
                    </p>
                  )}
                </div>
              </div>
            )}
          </Grid>
          <Grid item md={2}>
            <div className={classes.containerInfo}>
              <p className={classes.infoTitle}>Package Type</p>
              <p className={classes.infoText}>
                {subOrder?.delivery_order?.delivery_type?.delivery_service?.delivery_service_price?.name.toUpperCase()}
              </p>
            </div>
          </Grid>
          <Grid item md={2.5}>
            <div className={classes.containerInfo}>
              <p className={classes.infoTitle}>Tracking Code</p>
              <p className={classes.infoText}>
                {subOrder?.delivery_order?.tracking_number}
              </p>
            </div>
          </Grid>
          <Grid item md={3.5}>
            <div className={classes.containerInfo}>
              <p className={classes.infoTitle}>Delivery Fee</p>
              <p className={classes.totalPrice}>
                S$
                {subOrder?.delivery_order?.delivery_type?.delivery_service?.delivery_service_price?.total_amount.toFixed(
                  2
                )}
              </p>
            </div>
          </Grid>
          <p
            onClick={handleOpenModalOrderSplitDetails}
            className={classes.seeOrderDetails}
          >
            See Order Detail
          </p>
        </Grid>
      </div>
      <ModalOrderSplitDetails
        openModalOrderSplitDetails={openModalOrderSplitDetails}
        handleCloseModalOrderSplitDetails={handleCloseModalOrderSplitDetails}
        handleOpenModalProof={handleOpenModalProof}
        orderData={orderData}
        subOrder={subOrder}
      />
      <ModalDeliveryProof
        openModalProof={openModalProof}
        handleCloseModalProof={handleCloseModalProof}
        deliveryData={deliveryData}
        handleOpenModalOrderDetails={handleOpenModalOrderSplitDetails}
      />
    </div>
  );
};

export default OrderItemSplit;
