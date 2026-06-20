//React
import {
  endOfMonth,
  format as formatDate,
  startOfMonth,
  subMonths,
} from "date-fns";
import React, { useEffect } from "react";
import { Line } from "react-chartjs-2";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { MIN_BALANCE_FOR_WITHDRAW } from "../../../api/balance/getBalance";

//MUI
import { Grid, Pagination } from "@mui/material";

//Components
import PrimaryButton from "../../../components/buttons/PrimaryButton/index";
import AddProductTypeModal from "../../../components/dashboard/modal/addProductType/AddProductType";
import ModalConfirmWithdraw from "../../../components/modal/ModalConfirmWithdraw/ModalConfirmWithdraw";
import ModalWithdraw from "../../../components/modal/ModalWithdraw/ModalWithdraw";

//Assets
import { ReactComponent as InfoCircleGrey } from "../../../assets/icons/InfoCircleGrey.svg";
import { ReactComponent as AddProductType } from "../../../assets/icons/add-product-type.svg";
import { ReactComponent as Wallet } from "../../../assets/icons/wallet.svg";
import { ReactComponent as StockIsGood } from "../../../assets/images/StockIsGood.svg";

//Styles
import { useState } from "react";
import { getRangeMonthsData } from "../../../helper/DateHelper";
import { fetchIncomeAnalytics } from "../../../store/getIncomeAnalytics/getIncomeAnalyticsSlice";
import classes from "./Dashboard.module.scss";
import { customTooltipDesign } from "./Services";

//Conf
const CURRENT_DATE = formatDate(endOfMonth(new Date()), "yyyy-MM-dd");
const PREV_SIX_MONTHS_DATE = formatDate(
  startOfMonth(subMonths(new Date(), 6)),
  "yyyy-MM-dd"
);
const LABELS = getRangeMonthsData({
  currentDate: new Date(),
  direction: "previous",
  format: "MMMM",
  longRange: 6,
});

const chartOptions = {
  tooltips: false,
  responsive: true,
  tension: 0.3,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      // Disable the on-canvas tooltip
      enabled: false,
      external: customTooltipDesign,
    },
  },
};

const Home = ({
  orderCards,
  open,
  handleOpen,
  handleClose,
  handleRedirectOrder,
  balance,
  activeWithdrawal,
  getShopBalance,
  getProcessingWithdraw,
  helpCentre,
  stock,
  stockPage,
  handleChangeStockPage,
}) => {
  const dispatch = useDispatch();
  const { shop } = useSelector((state) => state.auth.authData);
  const { data: analyticsData } = useSelector(
    (state) => state.getIncomeAnalytics
  );

  // Modal withdraw balance state
  const [openModalWithdraw, setOpenModalWithdraw] = useState(false);
  const handleOpenModalWithdraw = () => setOpenModalWithdraw(true);
  const handleCloseModalWithdraw = () => setOpenModalWithdraw(false);

  // Modal confirm withdrawal state
  const [openModalConfirmWithdraw, setOpenModalConfirmWithdraw] =
    useState(false);
  const handleOpenModalConfirmWithdraw = () =>
    setOpenModalConfirmWithdraw(true);
  const handleCloseModalConfirmWithdraw = () =>
    setOpenModalConfirmWithdraw(false);

  const data = {
    labels: LABELS,
    datasets: [
      {
        data: LABELS.map((item) => ({
          ...analyticsData.find((data) =>
            data?.month_year_long_date?.includes(item)
          ),
          month: item,
        })),
        borderColor: "#6FF5D5",
        backgroundColor: "#6FF5D5",
        parsing: {
          xAxisKey: "month",
          yAxisKey: "income",
        },
      },
    ],
  };

  useEffect(() => {
    dispatch(
      fetchIncomeAnalytics({
        shop_id: shop?.id,
        start_date: PREV_SIX_MONTHS_DATE,
        end_date: CURRENT_DATE,
      })
    );
  }, [dispatch, shop]);

  return (
    <Grid container rowGap={1}>
      <Grid item lg={6} md={12}>
        <div className={classes.orders}>
          <p className={classes.title}>Orders</p>
          <div className={classes.cards}>
            {orderCards?.map(
              (item, index) =>
                item.active && (
                  <div key={index} className={classes.card}>
                    <div className={classes.cardDetail}>
                      <div className={classes.icon}>{item.icon}</div>
                      <p className={classes.text}>{item.label}</p>
                    </div>
                    <p className={classes.newOrderText}>NEW ORDER</p>
                    <p className={classes.quantity}>{item.newOrder}</p>
                    <Link to="/orders">
                      <div
                        onMouseDown={() => handleRedirectOrder(item.url)}
                        className={classes.button}
                      >
                        <p>Manage Orders</p>
                      </div>
                    </Link>
                  </div>
                )
            )}
            {orderCards?.reduce(
              (total, item) => item.active && total + item.active,
              0
            ) < 1 && ( // Please change to 2 if digital product already implemented
              <div
                onClick={handleOpen}
                className={`${classes.card} ${classes.addType}`}
              >
                <AddProductType />
                <p className={classes.addTypeTitle}>
                  Turn On Additional Product/Services
                </p>
                <p className={classes.addTypeContent}>
                  Add another product type to get more income. You can add the
                  product with almost 200 products. Click this button to Add
                  Product Type to sell
                </p>
              </div>
            )}
          </div>
        </div>
        <AddProductTypeModal
          open={open}
          handleClose={handleClose}
          orderCards={orderCards}
        />
      </Grid>
      <Grid item lg={6} md={12}>
        <div className={classes.balance}>
          <p className={classes.title}>Accounts</p>
          <div className={classes.card}>
            <div className={classes.cardDetail}>
              <div className={classes.icon}>
                <Wallet />
              </div>
              <p className={classes.text}>Balance</p>
            </div>
            <div className={classes.row}>
              <p className={classes.price}>S${balance}</p>
              <div className={classes.withdrawButton}>
                <PrimaryButton
                  size="small"
                  variant="contained"
                  disabled={
                    balance < MIN_BALANCE_FOR_WITHDRAW || activeWithdrawal
                  }
                  onClick={handleOpenModalWithdraw}
                >
                  Withdraw
                </PrimaryButton>
              </div>
            </div>
            <p className={classes.note}>
              Note:
              <br /> Your withdraw request will be processed within 5-workdays
              (Saturday, Sunday & Public Holiday is not included)
            </p>
          </div>
        </div>
      </Grid>
      <Grid item xs={4}>
        <div className={classes.products}>
          <p className={classes.title}>Inventory</p>
          <div className={classes.card}>
            {stock?.results?.length ? (
              <div>
                <div className={classes.inventoryContainer}>
                  <table>
                    <thead>
                      <tr>
                        <th style={{ width: "55%" }}>Product Name</th>
                        <th style={{ width: "45%" }}>Stocks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stock?.results?.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <div className={classes.productContainer}>
                              <img src={item.cover_image_url} alt="product" />
                              <p>{item?.title}</p>
                            </div>
                          </td>
                          <td className={classes.stockCount}>
                            <p
                              className={
                                item.total_stock > 0
                                  ? classes.stockLow
                                  : classes.stockZero
                              }
                            >
                              {item.total_stock}
                            </p>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className={classes.paginationContainer}>
                  <Pagination
                    count={stock?.total_pages}
                    page={stockPage}
                    onChange={handleChangeStockPage}
                  />
                </div>
              </div>
            ) : (
              <div className={classes.goodStock}>
                <StockIsGood />
              </div>
            )}
          </div>
        </div>
      </Grid>
      <Grid item xs={5}>
        <div className={classes.income}>
          <p className={classes.title}>
            Overall Analytics <InfoCircleGrey className={classes.infoIcon} />
          </p>
          <div className={classes.card}>
            <p className={classes.title}>Income (S$)</p>
            <div>
              <Line data={data} options={chartOptions} />
            </div>
          </div>
        </div>
      </Grid>
      <Grid item xs={3}>
        <div className={classes.helpCentre}>
          <p className={classes.title}>Help Center</p>
          <div className={classes.card}>
            <div>
              {helpCentre?.map((item, index) => (
                <div key={index} className={classes.helpContainer}>
                  <img src={item.image} alt="tech" />
                  <div>
                    <p className={classes.helpTitle}>{item.title}</p>
                    <p className={classes.helpDetails}>{item.details}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Grid>
      <ModalWithdraw
        openModalWithdraw={openModalWithdraw}
        handleCloseModalWithdraw={handleCloseModalWithdraw}
        handleOpenModalConfirmWithdraw={handleOpenModalConfirmWithdraw}
      />
      <ModalConfirmWithdraw
        openModalConfirmWithdraw={openModalConfirmWithdraw}
        handleCloseModalConfirmWithdraw={handleCloseModalConfirmWithdraw}
        getShopBalance={getShopBalance}
        getProcessingWithdraw={getProcessingWithdraw}
      />
    </Grid>
  );
};

export default Home;
