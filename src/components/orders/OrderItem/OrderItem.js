// React
import moment from "moment/moment";
import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useHref } from "react-router-dom";
import { getSingleDeliveryLabel } from "../../../api/orders/getSingleDeliveryLabel";
import { getSinglePickList } from "../../../api/orders/getSinglePickList";
import { axiosInstance } from "../../../config/api";
import { fileDownloader } from "../../../helper/fileDownloader";
import useNotification from "../../../hooks/useNotification";
import {
  SLA_BREACH_NOTIFICATION,
  getNewOrders,
} from "../../../store/notifications/newOrderSlice";

// MUI
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import { Divider, Grid, Menu, MenuItem } from "@mui/material";

// Styles
import ProfileIcon from "../../../assets/icons/profile.svg";
import TimeIcon from "../../../assets/icons/time-circle.svg";
import classes from "./OrderItem.module.scss";

// Components
import BlueCheckBox from "../../checkbox/BlueCheckBox/BlueCheckBox";
import ModalCancelOrder from "../ModalCancelOrder/ModalCancelOrder";
import ModalCompleteOrder from "../ModalCompleteOrder/ModalCompleteOrder";
import ModalDeliveryProof from "../ModalDeliveryProof/ModalDeliveryProof";
import ModalOrderDetails from "../ModalOrderDetails/ModalOrderDetails";
import ModalRespond from "../ModalRespond/ModalRespond";
import ModalStartDelivery from "../ModalStartDelivery/ModalStartDelivery";
import OrderItemBundle from "../OrderItemBundle/OrderItemBundle";
import OrderWarning from "../OrderWarning/OrderWarning";
import OrderItemSplit from "./OrderItemSplit";
import FooterElement from "./components/FooterElement";
import ResponseElement from "./components/ResponseElement";

// Constant
import { currencyFormatter } from "../../../helper/currencyFormatter";
import { ORDER_STATE, PROCESSING_STATE } from "../constant/orderItemConstant";
import CardFooterSplitOrder from "./components/CardFooterSplitOrder";

const OrderItem = ({
  getOrders,
  orderData,
  refNoParam,
  isCheckboxAvailable,
  bulkOrderIds,
  handleCheckOrderItem,
  setIsModalOpen,
}) => {
  const {
    id,
    status,
    sub_status,
    ref_code,
    order_date,
    buyer,
    delivery_info,
    sub_orders,
    items,
    detail,
    shipment,
    price_summary,
    processing,
    cancellation,
    status_history,
  } = orderData;
  const dispatch = useDispatch();
  const [_msg, sendNotification] = useNotification();
  const [expandProduct, setExpandProduct] = useState(false);
  const urlRedirectInvoice = useHref("/invoice");

  // State for dropdown
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClickDropdown = (event) => {
    !anchorEl ? setAnchorEl(event.currentTarget) : setAnchorEl(null);
  };

  // Price dropdown state
  const [anchorPrice, setAnchorPrice] = useState(null);
  const openPrice = Boolean(anchorPrice);
  const handleOpenPrice = (event) => {
    setAnchorPrice(event.currentTarget);
  };
  const handleClosePrice = () => {
    setAnchorPrice(null);
  };

  const handleCloseDropdown = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    if (refNoParam) {
      const timeOutId = setTimeout(() => {
        handleOpenModalOrderDetails();
      }, 500);
      return () => clearTimeout(timeOutId);
    }
  }, []);

  // Modal see order details
  const [openModalOrderDetails, setOpenModalOrderDetails] = useState(false);
  const handleOpenModalOrderDetails = () => setOpenModalOrderDetails(true);
  const handleCloseModalOrderDetails = () => setOpenModalOrderDetails(false);

  // Modal complete order state
  const [openModalComplete, setOpenModalComplete] = useState(false);
  const handleOpenModalComplete = () => setOpenModalComplete(true);
  const handleCloseModalComplete = () => setOpenModalComplete(false);

  // Modal start delivery
  const [openModalStartDelivery, setOpenModalStartDelivery] = useState(false);
  const handleOpenModalStartDelivery = () => setOpenModalStartDelivery(true);
  const handleCloseModalStartDelivery = () => setOpenModalStartDelivery(false);

  // Modal delivery proof state
  const [openModalProof, setOpenModalProof] = useState(false);
  const handleOpenModalProof = () => setOpenModalProof(true);
  const handleCloseModalProof = () => setOpenModalProof(false);

  // Modal cancel order state
  const [openModalCancel, setOpenModalCancel] = useState(false);
  const handleOpenModalCancel = () => setOpenModalCancel(true);
  const handleCloseModalCancel = () => setOpenModalCancel(false);

  // Modal respond cancel order state
  const [openModalRespond, setOpenModalRespond] = useState(false);
  const handleOpenModalRespond = () => setOpenModalRespond(true);
  const handleCloseModalRespond = () => setOpenModalRespond(false);

  // Disable fetch order list
  useEffect(() => {
    setIsModalOpen(openModalStartDelivery);
  }, [openModalStartDelivery]);

  // Download label state
  const [isDownloadingLabel, setIsDownloadingLabel] = useState(false);

  // Data
  const parentState = ORDER_STATE[status] ? ORDER_STATE[status] : "All Orders";
  const childState =
    PROCESSING_STATE[processing?.processing_status]?.param ?? null;
  const orderState = parentState === "Processing" ? childState : parentState;
  const orderDetail = {
    no: ref_code,
    date: order_date,
    trackingCode: shipment?.tracking_number,
  };
  const customer = {
    name: buyer?.name,
    address: delivery_info?.destination?.address,
  };
  const responseDeadline = detail?.auto_cancel_deadline
    ? moment(detail.auto_cancel_deadline).format("D MMMM YYYY. HH:mm")
    : "";
  const subOrders = sub_orders.map((orders) => {
    return {
      ...orders,
      delivery_order: {
        ...orders?.delivery_order,
        items: orders?.delivery_order?.items.map((product) => {
          return {
            ...product,
            productData: items.find(
              (item) => item?.id === product?.checkout_item_id
            ),
          };
        }),
      },
    };
  });
  const delivery = delivery_info?.is_using_shop_fleet
    ? `Seller's Fleet (${subOrders[0]?.delivery_order?.delivery_type?.shop_fleet?.shop_fleet_delivery_fee?.short_name})`
    : subOrders[0]?.delivery_order?.delivery_type?.delivery_service?.code;
  const deliveryFee = delivery_info?.total_delivery_fee_string;
  const totalPriceAmount = price_summary?.total_amount_string;
  const totalPriceItem = price_summary?.total_item_price_string;
  const isSplittedOrder = subOrders?.length > 1;
  const baseStatus =
    status === "PROCESSING" ? processing?.processing_status : status;

  const getProceedDeadline = () => {
    switch (status) {
      case "PENDING":
        return responseDeadline;
      case "PROCESSING":
        return moment(processing?.processing_deadline_date).format(
          "D MMMM YYYY HH:mm"
        );

      default:
        return "-";
    }
  };

  const isSlaToBreach = () => {
    switch (status) {
      case "PENDING":
        return (
          moment(detail?.auto_cancel_deadline).diff(moment(), "days", true) <=
          SLA_BREACH_NOTIFICATION
        );
      case "PROCESSING":
        if (
          ["WAITING FOR PICKUP", "WAITING TO DROP OFF"].includes(childState)
        ) {
          return false;
        } else {
          return (
            moment(processing?.processing_deadline_date).diff(
              moment(),
              "days",
              true
            ) <= SLA_BREACH_NOTIFICATION
          );
        }

      default:
        return false;
    }
  };

  const isSlaBreach = () => {
    const checkValid = status === "EXPIRED" ? true : false;
    return checkValid;
  };

  // Handle expand view products
  const handleViewMore = () => {
    setExpandProduct((current) => !current);
  };

  // Handle Action Button in Footer
  const handleProceed = async ({
    status,
    processingStatus,
    id,
    isShopFleet,
  }) => {
    if (status === "DELIVERING") return handleOpenModalComplete();
    if (
      status === "PROCESSING" &&
      processingStatus === "READY_TO_DELIVER" &&
      !isShopFleet
    )
      return handleOpenModalStartDelivery();

    const combinedStatus = processingStatus ?? status;

    try {
      const action = {
        PENDING: "approve",
        PACKING: "finish-packing",
        READY_TO_DELIVER: "deliver",
      };

      const getPayload = () => {
        if (isShopFleet && combinedStatus === "READY_TO_DELIVER") {
          return {
            is_pickup: false,
          };
        } else {
          return;
        }
      };

      await axiosInstance.post(
        `/shop-orders/${id}/${action[combinedStatus]}`,
        getPayload()
      );
      if (status === "PENDING") dispatch(getNewOrders());
      await getOrders();

      sendNotification({
        msg: "Order status successfully updated",
        variant: "success",
      });
    } catch (error) {
      sendNotification({
        msg: error.response.data.message
          ? error.response.data.message
          : "Failed to update order status",
        variant: "error",
      });
    }
  };

  // Handle see order details
  const seeOrderDetails = () => {
    handleCloseDropdown();
    handleOpenModalOrderDetails();
  };

  // Handle cancel order
  const cancelOrder = () => {
    handleCloseDropdown();
    handleOpenModalCancel();
  };

  // Reject cancel by seller if any cancellation request
  const disableCancelOrder = () => {
    handleCloseDropdown();
    sendNotification({
      msg: "Please take action for the cancellation request",
      variant: "warning",
    });
  };

  // Handle download transaction report
  const downloadTransactionReport = () => {
    window.open(`${urlRedirectInvoice}/${id}`, "_blank");
    handleCloseDropdown();
  };

  // Handle print labels
  const printSingleAwb = async () => {
    handleCloseDropdown();
    try {
      setIsDownloadingLabel(true);

      await getSingleDeliveryLabel(id).then((pdfBlob) => {
        fileDownloader(
          pdfBlob,
          `Smart Apes Delivery Label ${orderDetail?.no}.pdf`
        );
      });
    } catch (error) {
      const errorResponse = JSON.parse(error.message);
      if (errorResponse.code === 400) {
        sendNotification({
          msg: errorResponse.message,
          variant: "info",
        });
      } else {
        sendNotification({
          msg: "Unable to download label, please try again later",
          variant: "error",
        });
      }
    } finally {
      setIsDownloadingLabel(false);
    }
  };

  // Handle print pick list
  const printSinglePickList = async () => {
    handleCloseDropdown();
    try {
      setIsDownloadingLabel(true);

      await getSinglePickList(id).then((pdfBlob) => {
        fileDownloader(pdfBlob, `Smart Apes Picklist ${orderDetail?.no}.pdf`);
      });
    } catch (error) {
      sendNotification({
        msg: "Unable to download pick list, please try again later",
        variant: "error",
      });
    } finally {
      setIsDownloadingLabel(false);
    }
  };

  // Set item in dropdown button
  const getDropdownMenu = useCallback(
    (status, isSplittedOrder) => {
      const MENU_ITEM = {
        SEE_ORDER_DETAILS: {
          label: "See Order Details",
          action: seeOrderDetails,
        },
        PRINT_INVOICE: {
          label: "Print Invoice",
          action: downloadTransactionReport,
        },
        PRINT_PICKLIST: {
          label: "Print PickList",
          action: printSinglePickList,
        },
        PRINT_AWB: { label: "Print AWB", action: printSingleAwb },
        CANCEL_ORDER: {
          label: "Cancel Order",
          action:
            sub_status !== "USER_CANCEL_ORDER"
              ? cancelOrder
              : disableCancelOrder,
        },
      };

      const {
        SEE_ORDER_DETAILS,
        PRINT_INVOICE,
        PRINT_PICKLIST,
        PRINT_AWB,
        CANCEL_ORDER,
      } = MENU_ITEM;

      let menu;
      switch (status) {
        case "PENDING":
          menu = [PRINT_INVOICE, CANCEL_ORDER];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "PACKING":
          menu = [PRINT_PICKLIST, PRINT_AWB, PRINT_INVOICE, CANCEL_ORDER];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "READY_TO_DELIVER":
          menu = [PRINT_PICKLIST, PRINT_AWB, PRINT_INVOICE, CANCEL_ORDER];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "WAITING_FOR_PICKUP":
          menu = [PRINT_PICKLIST, PRINT_AWB, PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "WAITING_TO_DROP_OFF":
          menu = [PRINT_PICKLIST, PRINT_AWB, PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "DELIVERING":
          menu = [PRINT_PICKLIST, PRINT_AWB, PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "DELIVERED":
          menu = [PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "ORDER_COMPLETE":
          menu = [PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "ORDER_CANCEL":
          menu = [PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        case "EXPIRED":
          menu = [PRINT_INVOICE];
          if (!isSplittedOrder) menu.unshift(SEE_ORDER_DETAILS);
          break;
        default:
          menu = [];
          break;
      }

      return menu;
    },
    [status]
  );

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

  const orderItemBundleProps = {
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
    baseStatus,
    isSplittedOrder,
  };

  if (orderData?.bundles?.length > 0 && !isSplittedOrder) {
    return (
      <>
        <OrderItemBundle
          bundleData={orderData?.bundles}
          orderItemBundleProps={orderItemBundleProps}
        />
        <ModalCancelOrder
          openModalCancel={openModalCancel}
          handleCloseModalCancel={handleCloseModalCancel}
          orderId={id}
          getOrders={getOrders}
        />
        <ModalRespond
          openModalRespond={openModalRespond}
          handleCloseModalRespond={handleCloseModalRespond}
          orderId={id}
          cancellation={cancellation}
          getOrders={getOrders}
        />
        <ModalStartDelivery
          openModalStartDelivery={openModalStartDelivery}
          handleCloseModalStartDelivery={handleCloseModalStartDelivery}
          getOrders={getOrders}
          orderId={id}
          subOrders={sub_orders}
        />
        <ModalCompleteOrder
          openModalComplete={openModalComplete}
          handleCloseModalComplete={handleCloseModalComplete}
          orderId={id}
          getOrders={getOrders}
        />
        <ModalOrderDetails
          openModalOrderDetails={openModalOrderDetails}
          handleCloseModalOrderDetails={handleCloseModalOrderDetails}
          orderData={orderData}
          subOrders={subOrders}
          handleOpenModalProof={handleOpenModalProof}
        />
        <ModalDeliveryProof
          openModalProof={openModalProof}
          handleCloseModalProof={handleCloseModalProof}
          deliveryData={sub_orders?.[0]?.delivery_order}
          handleOpenModalOrderDetails={handleOpenModalOrderDetails}
        />
      </>
    );
  }

  return (
    <div>
      {sub_orders?.length > 1 ? (
        // Splitted order component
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
            <OrderWarning
              content={
                <p>
                  This order has been split into {sub_orders?.length} Delivery
                  Order cause using{" "}
                  <span className={classes.deliveryName}>NinjaVan</span>.{" "}
                  {/* <span className={classes.learnMore}>Learn More</span> */}
                </p>
              }
              type="info"
              length={6}
            />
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
            <div className={classes.containerFooterSplit}>
              <CardFooterSplitOrder
                id={id}
                status={status}
                subStatus={sub_status}
                priceSummary={price_summary}
                processingStatus={processing?.processing_status}
                processingState={PROCESSING_STATE}
                subOrders={subOrders}
                cardSplitOrderData={cardSplitOrderData}
              />
            </div>
            {subOrders.map((subOrder, index) => (
              <OrderItemSplit
                orderDetail={orderDetail}
                orderData={orderData}
                orderState={orderState}
                deliveryData={orderData?.shipment}
                subOrder={subOrder}
                status={status}
                key={index}
              />
            ))}
          </div>
        </div>
      ) : (
        // Single order component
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
            <Grid container>
              <Grid item md={4}>
                {expandProduct ? (
                  subOrders[0]?.delivery_order?.items?.map(
                    (orderItem, index) => (
                      <div key={index} className={classes.productContainer}>
                        <img
                          className={classes.productImage}
                          src={orderItem?.productData?.image_url}
                          alt="Product"
                        />
                        <div>
                          <p className={classes.productName}>
                            {orderItem?.productData?.title}
                          </p>
                          <div className={classes.priceContainer}>
                            <p className={classes.productPrice}>
                              {orderItem?.productData?.qty} &times;{" "}
                              {currencyFormatter({
                                value:
                                  subOrders[0]?.delivery_order?.items[0]
                                    ?.productData?.total_base_price,
                              })}
                            </p>
                          </div>
                          <p className={classes.note}>
                            Note: {`"${orderItem?.productData?.notes ?? ""}"`}
                          </p>
                          {index ===
                            subOrders[0]?.delivery_order?.items?.length - 1 && (
                            <p
                              className={classes.actionViewOther}
                              onClick={handleViewMore}
                            >
                              See Less
                              <KeyboardArrowUpIcon />
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <div className={classes.productContainer}>
                    <img
                      className={classes.productImage}
                      src={
                        subOrders[0]?.delivery_order?.items[0]?.productData
                          ?.image_url
                      }
                      alt="Product"
                    />
                    <div>
                      <p className={classes.productName}>
                        {
                          subOrders[0]?.delivery_order?.items[0]?.productData
                            ?.title
                        }
                      </p>
                      <div className={classes.priceContainer}>
                        <p className={classes.productPrice}>
                          {
                            subOrders[0]?.delivery_order?.items[0]?.productData
                              ?.qty
                          }{" "}
                          &times;{" "}
                          {currencyFormatter({
                            value:
                              subOrders[0]?.delivery_order?.items[0]
                                ?.productData?.total_base_price,
                          })}
                        </p>
                      </div>
                      <p className={classes.note}>
                        Note:{" "}
                        {`"${
                          subOrders[0]?.delivery_order?.items[0]?.productData
                            ?.notes ?? ""
                        }"`}
                      </p>
                      {subOrders[0]?.delivery_order?.items?.length > 1 && (
                        <p
                          className={classes.actionViewOther}
                          onClick={handleViewMore}
                        >
                          See {subOrders[0]?.delivery_order?.items?.length - 1}{" "}
                          others products <KeyboardArrowDownIcon />
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </Grid>
              <Grid item md={2}>
                <div className={classes.containerInfo}>
                  <p className={classes.infoTitle}>Delivery Address</p>
                  <p className={classes.infoText}>{customer.address}</p>
                </div>
              </Grid>
              <Grid item md={1.6}>
                <div className={classes.containerInfo}>
                  <p className={classes.infoTitle}>Delivery Services</p>
                  <p className={classes.infoText}>
                    {delivery} <br />
                    (Delivery Fee {deliveryFee})
                  </p>
                </div>
              </Grid>
              <Grid item md={2.4}>
                <div className={classes.containerInfo_tracking}>
                  <p className={classes.infoTitle}>Tracking Code</p>
                  <p className={classes.infoText}>
                    {subOrders[0]?.delivery_order?.tracking_number}
                  </p>
                </div>
              </Grid>
              <Grid item md={2}>
                <div className={classes.containerInfo}>
                  <p className={classes.infoTitle}>Grand Total</p>
                  <p className={classes.totalPrice}>
                    {totalPriceAmount}{" "}
                    <ExpandMoreIcon
                      onClick={handleOpenPrice}
                      sx={{ fontSize: "20px", cursor: "pointer" }}
                    />
                    <Menu
                      anchorEl={anchorPrice}
                      open={openPrice}
                      onClose={handleClosePrice}
                      anchorOrigin={{
                        vertical: "bottom",
                        horizontal: "right",
                      }}
                      transformOrigin={{
                        vertical: "top",
                        horizontal: "right",
                      }}
                      MenuListProps={{ sx: { py: 0 } }}
                    >
                      <MenuItem disableRipple divider>
                        <p style={{ fontWeight: "700" }}>Total Details</p>
                      </MenuItem>
                      <MenuItem
                        disableRipple
                        divider
                        className={classes.totalPriceMenu}
                      >
                        <p style={{ fontWeight: "600" }}>Product Total</p>
                        <p>
                          {currencyFormatter({
                            value:
                              subOrders[0]?.delivery_order?.items[0]
                                ?.productData?.total_base_price,
                          })}
                        </p>
                      </MenuItem>
                      <MenuItem
                        disableRipple
                        divider
                        className={classes.totalPriceMenu}
                      >
                        <p style={{ fontWeight: "600" }}>Discount</p>
                        <p>
                          {currencyFormatter({
                            value:
                              subOrders[0]?.delivery_order?.items[0]
                                ?.productData?.total_discount_price,
                            isNegative: true,
                          })}
                        </p>
                      </MenuItem>
                      <MenuItem
                        disableRipple
                        className={classes.totalPriceMenu}
                      >
                        <p style={{ fontWeight: "600" }}>Shipping Cost</p>
                        <p>{deliveryFee}</p>
                      </MenuItem>
                    </Menu>
                  </p>
                </div>
              </Grid>
            </Grid>
          </div>
          <div className={classes.cardFooter}>
            <FooterElement
              status={status}
              processingStatus={processing?.processing_status}
              PROCESSING_STATE={PROCESSING_STATE}
              subStatus={sub_status}
              action={() =>
                handleProceed({
                  status,
                  processingStatus: processing?.processing_status,
                  id,
                  isShopFleet: delivery_info?.is_using_shop_fleet,
                })
              }
              openDropdown={(e) => handleClickDropdown(e)}
              isUsingShopFleet={delivery_info?.is_using_shop_fleet}
              isDownloadingLabel={isDownloadingLabel}
            />
            <Menu
              anchorEl={anchorEl}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
              sx={{
                zIndex: 1500,
              }}
              open={open}
              onClose={handleCloseDropdown}
              PaperProps={{
                sx: {
                  mt: 0.5,
                  borderRadius: 2,
                  "& .MuiMenu-list": {
                    width: "fit-content",
                    color: "#7A7A7A",
                  },
                  "& .MuiMenuItem-root ": {
                    fontSize: "14px",
                    fontFamily: '"Poppins"',
                    fontWeight: "600",
                  },
                },
              }}
            >
              {getDropdownMenu(baseStatus, isSplittedOrder)?.map(
                (item, index) => (
                  <div key={index}>
                    <MenuItem onClick={item.action}>
                      {item.icon && item.icon}&nbsp;{item.label}
                    </MenuItem>
                    {index <
                      getDropdownMenu(baseStatus, isSplittedOrder)?.length -
                        1 && <Divider />}
                  </div>
                )
              )}
            </Menu>
          </div>
        </div>
      )}
      <ModalCancelOrder
        openModalCancel={openModalCancel}
        handleCloseModalCancel={handleCloseModalCancel}
        orderId={id}
        getOrders={getOrders}
      />
      <ModalRespond
        openModalRespond={openModalRespond}
        handleCloseModalRespond={handleCloseModalRespond}
        orderId={id}
        cancellation={cancellation}
        getOrders={getOrders}
      />
      <ModalStartDelivery
        openModalStartDelivery={openModalStartDelivery}
        handleCloseModalStartDelivery={handleCloseModalStartDelivery}
        getOrders={getOrders}
        orderId={id}
        subOrders={sub_orders}
      />
      <ModalCompleteOrder
        openModalComplete={openModalComplete}
        handleCloseModalComplete={handleCloseModalComplete}
        orderId={id}
        getOrders={getOrders}
      />
      <ModalOrderDetails
        openModalOrderDetails={openModalOrderDetails}
        handleCloseModalOrderDetails={handleCloseModalOrderDetails}
        orderData={orderData}
        subOrders={subOrders}
        handleOpenModalProof={handleOpenModalProof}
      />
      <ModalDeliveryProof
        openModalProof={openModalProof}
        handleCloseModalProof={handleCloseModalProof}
        deliveryData={sub_orders?.[0]?.delivery_order}
        handleOpenModalOrderDetails={handleOpenModalOrderDetails}
      />
    </div>
  );
};

export default OrderItem;
