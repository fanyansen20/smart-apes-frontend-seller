// React
import { useState, useEffect } from "react";
import { PDFViewer } from "@react-pdf/renderer";
import {
  Document,
  Font,
  Page,
  Text,
  Image,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import { useParams } from "react-router-dom";
import { axiosInstance } from "../../../../config/api";
import moment from "moment";
import { useNavigate } from "react-router-dom";

// Assets
import Poppins from "../../../../assets/fonts/poppins/poppins-regular.ttf";
import PoppinsBold from "../../../../assets/fonts/poppins/poppins-bold.ttf";
import SALogo from "../../../../assets/images/sa-logo.png";
import Stamp from "../../../../assets/images/paid-stamp.png";

Font.register({
  family: "Poppins",
  fonts: [
    {
      src: Poppins,
    },
    {
      src: PoppinsBold,
      fontWeight: "bold",
    },
  ],
});

// Create styles
const styles = StyleSheet.create({
  page: {
    backgroundColor: "#FFF",
    padding: 25,
  },
  logo: {
    width: 143,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    fontFamily: "Poppins",
  },
  headerRight: {
    flexDirection: "column",
    flexGrow: 1,
    alignItems: "flex-end",
    justifySelf: "flex-end",
  },
  invoiceTitle: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "#333333",
    marginBottom: "8px",
  },
  invoiceNumber: {
    fontSize: "12px",
    color: "#7E54F1",
  },
  overview: {
    flexDirection: "row",
    marginTop: "20px",
    fontFamily: "Poppins",
    firstOverview: {
      width: 190,
      paddingRight: 10,
    },
    secondOverview: {
      width: 150,
      paddingRight: 10,
    },
    infoTitle: {
      fontSize: "12px",
      fontWeight: "bold",
      color: "#333333",
    },
    infoText: {
      fontSize: "12px",
      color: "#475467",
      marginBottom: 7,
    },
  },
  table: {
    marginTop: 10,
    paddingTop: 9,
    fontFamily: "Poppins",
    fontSize: "12px",
    borderTop: "1px solid #F0F0F0",
    header: {
      flexDirection: "row",
      backgroundColor: "#CCCCCC",
      color: "#333333",
      padding: 5,
      fontWeight: "bold",
    },
    content: {
      flexDirection: "row",
      color: "#475467",
      padding: 5,
    },
    firstCol: {
      width: 270,
    },
    secondCol: {
      width: 80,
      textAlign: "center",
    },
    thirdCol: {
      width: 100,
      textAlign: "center",
    },
    fourthCol: {
      width: 100,
      textAlign: "center",
    },
  },
  total: {
    marginTop: 15,
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    fontFamily: "Poppins",
    title: {
      color: "#333333",
      fontSize: "14px",
    },
    content: {
      color: "#475467",
      fontWeight: "bold",
      fontSize: "16px",
      marginLeft: 17,
      marginRight: 15,
    },
  },
  pageBackground: {
    position: "absolute",
    backgroundAttachment: "fixed",
    padding: 130,
    left: 0,
    right: 0,
    margin: "0 auto",
  },
});

const PrintMassInvoice = () => {
  const params = useParams();
  const [orderData, setOrderData] = useState();
  const navigate = useNavigate();

  useEffect(() => {
    getOrderData();
  }, [params.orderId]); //eslint-disable-line

  // Get order detail
  const getOrderData = async () => {
    try {
      const paramArray = params.orderIds.split(";");

      if (!paramArray.length) return;

      const request = paramArray.map((param) =>
        axiosInstance.get(`/shop-orders/${param}`)
      );

      Promise.all([...request])
        .then((values) => {
          const _orderData = values?.map((order) => order.data);
          setOrderData(_orderData);
        })
        .catch(() => navigate("/not-found"));
    } catch (error) {
      console.error(error);
      setOrderData();
    }
  };

  return (
    <PDFViewer className="pdf-viewer" width="100%">
      <Document title="Smart Apes Invoice">
        {orderData?.map((order, index) => (
          <Page size="A4" key={index} style={styles.page}>
            <View style={styles.header}>
              <Image style={styles.logo} source={SALogo} />
              <View style={styles.headerRight}>
                <Text style={styles.invoiceTitle}>INVOICE No.</Text>
                <Text style={styles.invoiceNumber}>{order?.ref_code}</Text>
              </View>
            </View>
            <View style={styles.overview}>
              <View style={styles.overview.firstOverview}>
                <Text style={styles.overview.infoTitle}>Recipient Address</Text>
                <Text style={styles.overview.infoText}>
                  {order?.delivery_info?.destination?.address}
                  <br />
                  {order?.buyer?.phone_number}
                </Text>
              </View>
              <View style={styles.overview.secondOverview}>
                <Text style={styles.overview.infoTitle}>Buyer Name</Text>
                <Text style={styles.overview.infoText}>
                  {order?.buyer?.name}
                </Text>
                <Text style={styles.overview.infoTitle}>Seller Name</Text>
                <Text style={styles.overview.infoText}>
                  {order?.shop?.name}
                </Text>
              </View>
              <View>
                <Text style={styles.overview.infoTitle}>Transaction Date</Text>
                <Text style={styles.overview.infoText}>
                  {moment(order?.order_date).format("D MMMM YYYY HH:mm")}
                </Text>
                <Text style={styles.overview.infoTitle}>Payment Method</Text>
                <Text style={styles.overview.infoText}>
                  {order?.payment_method}
                </Text>
              </View>
            </View>
            <View style={styles.table}>
              <View style={styles.table.header}>
                <Text style={styles.table.firstCol}>Item Name</Text>
                <Text style={styles.table.secondCol}>Qty.</Text>
                <Text style={styles.table.thirdCol}>Price</Text>
                <Text style={styles.table.fourthCol}>Subtotal</Text>
              </View>
              {order?.items?.map((product, indexProduct) => (
                <View key={indexProduct} style={styles.table.content}>
                  <Text style={styles.table.firstCol}>{product?.title}</Text>
                  <Text style={styles.table.secondCol}>{product?.qty}</Text>
                  <Text style={styles.table.thirdCol}>
                    {product?.product?.final_price_string}
                  </Text>
                  <Text style={styles.table.fourthCol}>
                    {product?.total_price_string}
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.table}>
              <View style={styles.table.header}>
                <Text style={styles.table.firstCol}>Delivery Services</Text>
                <Text style={styles.table.secondCol}>Item Weight</Text>
                <Text style={styles.table.thirdCol}></Text>
                <Text style={styles.table.fourthCol}>Subtotal</Text>
              </View>
              <View style={styles.table.content}>
                <Text style={styles.table.firstCol}>
                  {order?.delivery_info?.is_using_shop_fleet
                    ? "Seller's Fleet"
                    : `${order?.sub_orders[0]?.delivery_order?.delivery_type?.delivery_service?.company_name?.toUpperCase()} (${
                        order?.sub_orders[0]?.delivery_order?.delivery_type
                          ?.delivery_service?.code
                      })`}
                </Text>
                <Text style={styles.table.secondCol}>
                  {order?.delivery_info?.total_weight?.value}
                  {order?.delivery_info?.total_weight?.unit}
                </Text>
                <Text style={styles.table.thirdCol}></Text>
                <Text style={styles.table.fourthCol}>
                  {order?.delivery_info?.total_delivery_fee_string}
                </Text>
              </View>
            </View>
            <View style={styles.total}>
              <Text style={styles.total.title}>Grand Total</Text>
              <Text style={styles.total.content}>
                {order?.price_summary?.total_amount_string}
              </Text>
            </View>
            <Image src={Stamp} style={styles.pageBackground} />
          </Page>
        ))}
      </Document>
    </PDFViewer>
  );
};

export default PrintMassInvoice;
