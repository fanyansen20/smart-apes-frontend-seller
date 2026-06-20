// React
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import numeral from "numeral";

// MUI
import { Modal, Backdrop, Fade, Box, IconButton, Grid } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

// Styles
import classes from "./ModalOrderDetails.module.scss";

const ModalOrderSplitDetails = ({
  openModalOrderSplitDetails,
  handleCloseModalOrderSplitDetails,
  orderData,
  subOrder,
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

  const getOrderHistory = () => {
    if (subOrder?.status_history.length) {
      const orderTimeline = subOrder?.status_history.map((item) => {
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
      });
      setOrderHistory(orderTimeline);
    }
  };

  const getProductPrice = () => {
    const sumPrice = subOrder?.delivery_order?.items.reduce(
      (acc, item) => acc + item.productData.price * item.qty,
      0
    );

    const sumBasePrice = subOrder?.delivery_order?.items.reduce(
      (acc, item) =>
        acc +
        (item.productData.total_base_price / item.productData.qty) * item.qty,
      0
    );

    const totalDiscount = sumBasePrice - sumPrice;

    const deliveryPrice =
      subOrder.delivery_order.delivery_type.delivery_service
        .delivery_service_price.total_amount ?? 0;

    setProductData({
      totalBasePrice: numeral(sumBasePrice).format("0,0.00"),
      totalPrice: numeral(sumPrice).format("0,0.00"),
      totalDiscount: numeral(totalDiscount).format("0,0.00"),
      subTotal: numeral(sumBasePrice + deliveryPrice).format("0,0.00"),
      deliveryFee: numeral(deliveryPrice).format("0,0.00"),
      grandTotal: numeral(sumPrice + deliveryPrice).format("0,0.00"),
    });
  };

  useEffect(() => {
    getOrderHistory();
    getProductPrice();
  }, []);

  const handleOpenProof = () => {
    handleCloseModalOrderSplitDetails();
    handleOpenModalProof();
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalOrderSplitDetails}
      onClose={handleCloseModalOrderSplitDetails}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalOrderSplitDetails}>
        <Box>
          <div className={classes.modalHeader}>
            <p className={classes.modalTitle}>Split Order details</p>
            <IconButton onClick={handleCloseModalOrderSplitDetails}>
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
                        {subOrder?.ref_code}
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
                                {item?.message}
                                {item.status === "Completed" && (
                                  <span
                                    onClick={handleOpenProof}
                                    className={classes.proof}
                                  >
                                    {/* See Proof */}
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
                    S${productData?.totalBasePrice}
                  </p>
                </div>
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Delivery Cost</p>
                  <p className={classes.infoContent}>
                    S${productData?.deliveryFee}
                  </p>
                </div>
                <hr />
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Subtotal</p>
                  <p className={classes.infoContent}>
                    S${productData?.subTotal}
                  </p>
                </div>
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Discount</p>
                  <p className={classes.infoContent}>
                    -S${productData?.totalDiscount}
                  </p>
                </div>
                <hr />
                <div className={classes.paymentItem}>
                  <p className={classes.infoTitle}>Grand Total</p>
                  <p className={classes.infoContent}>
                    S${productData?.grandTotal}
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

export default ModalOrderSplitDetails;
