// React
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { currencyFormatter } from "../../../helper/currencyFormatter";

// MUI
import CloseIcon from "@mui/icons-material/Close";
import { Backdrop, Box, Fade, Grid, IconButton, Modal } from "@mui/material";

// Styles
import classes from "./ModalOrderDetails.module.scss";

const ModalOrderDetails = ({
  openModalOrderDetails,
  handleCloseModalOrderDetails,
  orderData,
  subOrders,
  handleOpenModalProof,
}) => {
  const [orderHistory, setOrderHistory] = useState([]);
  const [productData, setProductData] = useState({
    totalBasePrice: "",
    totalPrice: "",
    totalDiscount: "",
    subTotal: "",
    deliveryFee: "",
    grandTotal: "",
  });
  const isShopFleet =
    subOrders?.[0]?.delivery_order?.delivery_type?.is_using_shop_fleet;
  const hasBundle = orderData?.bundles?.length > 0;

  const getOrderHistory = useCallback(() => {
    if (orderData?.sub_orders[0]?.status_history.length) {
      const orderTimeline = orderData?.sub_orders[0]?.status_history.map(
        (item) => {
          return {
            date: item?.created_at
              ? moment(item.created_at).format("D MMMM YYYY")
              : moment(new Date()).format("D MMMM YYYY"),
            time: item?.created_at
              ? moment(item.created_at).format("HH:mm")
              : moment(new Date()).format("HH:mm"),
            status: item?.status ?? "-",
            message: item?.message ?? "-",
          };
        }
      );
      setOrderHistory(orderTimeline);
    }
  }, [orderData.sub_orders[0]]);

  const getProductPrice = () => {
    const sumPrice = subOrders?.[0]?.delivery_order?.items.reduce(
      (acc, item) => acc + item.productData.price * item.qty,
      0
    );

    const sumBasePrice = subOrders?.[0]?.delivery_order?.items.reduce(
      (acc, item) =>
        acc +
        (item.productData.total_base_price / item.productData.qty) * item.qty,
      0
    );

    const bundlePrice = orderData?.price_summary?.total_item_price;
    const getBasePrice = () => (hasBundle ? bundlePrice : sumBasePrice);

    const totalDiscount = hasBundle ? 0 : sumBasePrice - sumPrice;
    const shopFleetPrice =
      subOrders[0]?.delivery_order?.delivery_type?.shop_fleet
        ?.shop_fleet_delivery_fee?.price;

    const deliveryServicePrice =
      subOrders?.[0]?.delivery_order?.delivery_type?.delivery_service
        ?.delivery_service_price?.total_amount ?? 0;

    const deliveryPrice = isShopFleet ? shopFleetPrice : deliveryServicePrice;

    setProductData({
      totalBasePrice: currencyFormatter({
        value: getBasePrice(),
      }),
      totalPrice: currencyFormatter({ value: sumPrice }),
      totalDiscount: currencyFormatter({
        value: Number(totalDiscount.toFixed(2)),
        isNegative: true,
      }),
      subTotal: currencyFormatter({
        value: getBasePrice() + deliveryPrice,
      }),
      deliveryFee: currencyFormatter({ value: deliveryPrice }),
      grandTotal: currencyFormatter({
        value: (hasBundle ? bundlePrice : sumPrice) + deliveryPrice,
      }),
    });
  };

  useEffect(() => {
    getOrderHistory();
    getProductPrice();
  }, []);

  const handleOpenProof = () => {
    handleCloseModalOrderDetails();
    handleOpenModalProof();
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalOrderDetails}
      onClose={handleCloseModalOrderDetails}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalOrderDetails}>
        <Box>
          <div className={classes.modalHeader}>
            <p className={classes.modalTitle}>Order details</p>
            <IconButton onClick={handleCloseModalOrderDetails}>
              <CloseIcon />
            </IconButton>
          </div>

          <Grid container>
            <Grid
              sx={{ borderRight: "1px dashed #E0E0E0" }}
              item
              md={6.5}
              xs={6.5}
            >
              <section className={classes.orderInfo}>
                <table>
                  <tbody>
                    <tr>
                      <td className={classes.infoTitle}>Order No.</td>
                      <td className={classes.infoContent}>
                        {orderData?.ref_code}
                        <Link target="_blank" to={`/invoice/${orderData.id}`}>
                          <span className={classes.detailBtn}>See Details</span>
                        </Link>
                      </td>
                    </tr>
                    <tr>
                      <td className={classes.infoTitle}>Date Transaction</td>
                      <td className={classes.infoContent}>
                        {moment(orderData?.order_date).format(
                          "D MMMM YYYY HH:mm"
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td className={classes.infoTitle}>Product Category</td>
                      <td
                        className={classes.infoContent}
                        style={{ textTransform: "capitalize" }}
                      >
                        {orderData?.type}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <hr />
              </section>
              {orderData?.status !== "PENDING" && (
                <section className={classes.orderStatus}>
                  <h5>Order Status</h5>
                  <div className={classes.timeline}>
                    <table>
                      <tbody>
                        {orderHistory.length > 0 ? (
                          orderHistory.map((item, index) => (
                            <tr key={index}>
                              <td className={classes.timelineTitle}>
                                {item.date}
                                <br /> {item.time}
                              </td>
                              <td className={classes.line}>
                                <p></p>
                              </td>
                              <td className={classes.timelineContent}>
                                {item.message}{" "}
                                {item.status === "DELIVERED" && (
                                  <span
                                    onClick={handleOpenProof}
                                    className={classes.proof}
                                  >
                                    See Proof
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td>No order history</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </Grid>
            <Grid item md={5.5} xs={5.5}>
              <section className={classes.paymentDetails}>
                <h5>Payment Details</h5>
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Price</p>
                  <p className={classes.infoContent}>
                    {productData?.totalBasePrice}
                  </p>
                </div>
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Delivery Cost</p>
                  <p className={classes.infoContent}>
                    {productData?.deliveryFee}
                  </p>
                </div>
                <hr />
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Subtotal</p>
                  <p className={classes.infoContent}>{productData?.subTotal}</p>
                </div>
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Discount</p>
                  <p className={classes.infoContent}>
                    {productData?.totalDiscount}
                  </p>
                </div>
                <hr />
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Grand Total</p>
                  <p className={classes.infoContent}>
                    {productData?.grandTotal}
                  </p>
                </div>
                <hr />
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Payment Method</p>
                  <p className={classes.infoContent}>
                    {orderData?.payment_method}
                  </p>
                </div>
              </section>
            </Grid>
          </Grid>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalOrderDetails;
