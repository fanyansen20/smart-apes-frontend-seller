// React
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { axiosInstance } from "../../../../config/api";
import moment from "moment";

// MUI
import { Container, Button, Backdrop, CircularProgress } from "@mui/material";

// Styles
import classes from "./PrintInvoice.module.scss";

// Assets
import { ReactComponent as PrintIcon } from "../../../../assets/icons/print.svg";
import { ReactComponent as Logo } from "../../../../assets/images/brand-black.svg";
import { ReactComponent as ErrorImg } from "../../../../assets/images/ErrorIllustration.svg";
import PaidStamp from "../../../../assets/images/paid-stamp.svg";

const PrintInvoice = () => {
  const params = useParams();
  const [orderData, setOrderData] = useState();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getOrderData();
  }, [params.orderId]); //eslint-disable-line

  // Get order detail
  const getOrderData = async () => {
    try {
      const res = await axiosInstance.get(`/shop-orders/${params.orderId}`);
      setOrderData(res.data);
    } catch (error) {
      console.error(error);
      setOrderData();
    } finally {
      setIsLoading(false);
    }
  };

  return isLoading ? (
    <div>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </div>
  ) : orderData ? (
    <div className={classes.container}>
      <section className={classes.appBar}>
        <Container maxWidth="lg">
          <Button onClick={() => window.print()} startIcon={<PrintIcon />}>
            Print
          </Button>
        </Container>
      </section>
      <Container maxWidth="lg">
        <section className={classes.content}>
          <div className={classes.wrapper}>
            <div className={classes.header}>
              <Logo />
              <div>
                <h1>ORDER No.</h1>
                <p className={classes.invoiceText}>{orderData?.ref_code}</p>
              </div>
            </div>
            <div className={classes.orderSummary}>
              <table>
                <tbody>
                  <tr>
                    <td className={classes.title} style={{ width: "35%" }}>
                      Recipient Address
                    </td>
                    <td className={classes.title} style={{ width: "30%" }}>
                      Buyer&apos;s Name
                    </td>
                    <td className={classes.title} style={{ width: "35%" }}>
                      Transaction Date
                    </td>
                  </tr>
                  <tr>
                    <td rowSpan="3" className={classes.label}>
                      {orderData?.delivery_info?.destination?.address}
                      <br />
                      {orderData?.buyer?.phone_number}
                    </td>
                    <td className={classes.label}>{orderData?.buyer?.name}</td>
                    <td className={classes.label}>
                      {moment(orderData?.order_date).format(
                        "D MMMM YYYY HH:mm"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className={classes.title}>Seller&apos;s Name</td>
                    <td className={classes.title}>Payment Method</td>
                  </tr>
                  <tr>
                    <td className={classes.label}>{orderData?.shop?.name}</td>
                    <td className={classes.label}>
                      {orderData?.payment_method}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <hr />
            <div className={classes.orderItem}>
              <table>
                <thead>
                  <tr className={classes.tableHeader}>
                    <th style={{ textAlign: "left", width: "45%" }}>
                      Item Name
                    </th>
                    <th style={{ width: "15%" }}>Qty.</th>
                    <th style={{ width: "20%" }}>Price</th>
                    <th style={{ width: "20%" }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {orderData?.items.map((item, index) => (
                    <tr key={index} className={classes.tableContent}>
                      <td>{item?.title}</td>
                      <td style={{ textAlign: "center" }}>{item?.qty}</td>
                      <td style={{ textAlign: "center" }}>
                        {item?.product?.final_price_string}
                      </td>
                      <td style={{ textAlign: "center" }}>
                        {item?.total_price_string}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <hr />
            <div className={classes.deliveryService}>
              <table>
                <thead>
                  <tr className={classes.tableHeader}>
                    <th style={{ textAlign: "left", width: "45%" }}>
                      Delivery Services
                    </th>
                    <th style={{ width: "15%" }}>Item Weight</th>
                    <th style={{ width: "20%", padding: "0px" }}></th>
                    <th style={{ width: "20%" }}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={classes.tableContent}>
                    <td>
                      {orderData?.delivery_info?.is_using_shop_fleet
                        ? "Seller's Fleet"
                        : `${orderData?.sub_orders[0]?.delivery_order?.delivery_type?.delivery_service?.company_name?.toUpperCase()} (${
                            orderData?.sub_orders[0]?.delivery_order
                              ?.delivery_type?.delivery_service?.code
                          })`}
                    </td>
                    <td style={{ textAlign: "center" }}>
                      {orderData?.delivery_info?.total_weight?.value}
                      {orderData?.delivery_info?.total_weight?.unit}
                    </td>
                    <td></td>
                    <td style={{ textAlign: "center" }}>
                      {orderData?.delivery_info?.total_delivery_fee_string}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <hr />
            <div className={classes.totalPrice}>
              <p className={classes.label}>Grand Total</p>
              <p className={classes.data}>
                {orderData?.price_summary?.total_amount_string}
              </p>
            </div>
          </div>
        </section>
      </Container>
      <img className={classes.stamp} src={PaidStamp} alt="paid" />
    </div>
  ) : (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <ErrorImg />
      <p>Invoice Not Found</p>
      <Link to="/orders">
        <Button className={classes.btnDefault}>Back to Order</Button>
      </Link>
    </div>
  );
};

export default PrintInvoice;
