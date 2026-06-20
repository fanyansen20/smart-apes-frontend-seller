// React
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

// Helper
import moment from "moment/moment";
import numeral from "numeral";
import { getBalance } from "../../../api/balance/getBalance";
import { getProcessingRequest } from "../../../api/withdraw/getProcessingRequest";
import { fetchBankList } from "../../../store/getBankList/getBankListSlice";

// MUI
import { Button, Grid } from "@mui/material";

// Components
import ModalConfirmWithdraw from "../../../components/modal/ModalConfirmWithdraw/ModalConfirmWithdraw";
import ModalWithdraw from "../../../components/modal/ModalWithdraw/ModalWithdraw";
import TransactionHistory from "./components/TransactionHistory";

// Assets
import Astronaut from "../../../assets/images/astronaut.png";

// Style
import classes from "./Balance.module.scss";

// Constant
import { MIN_BALANCE_FOR_WITHDRAW } from "../../../api/balance/getBalance";

const Balance = () => {
  const dispatch = useDispatch();
  const userData = useSelector((store) => store.auth);
  const [balance, setBalance] = useState(0);
  const [activeWithdraw, setActiveWithdraw] = useState({});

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

  const getWithdrawRequest = async () => {
    const withdrawRequest = await getProcessingRequest(userData.shopData.id);
    setActiveWithdraw(withdrawRequest.data);
  };

  // Get shop balance
  const getShopBalance = async () => {
    const balanceData = await getBalance(userData.shopData.id);

    // Format balance into 2 decimals
    const balance = numeral(balanceData.data.balance).format("0,0.00");

    setBalance(balance);
  };

  useEffect(() => {
    getShopBalance();
    getWithdrawRequest();
    dispatch(fetchBankList(userData.shopData.id));
  }, []);

  return (
    <Grid container className={classes.balanceContainer} spacing={2}>
      <Grid item md={12} xs={12}>
        <h1>Balance</h1>
      </Grid>
      <Grid item md={6} xs={12}>
        <div className={classes.cardLeft}>
          <div>
            <h3>Your Balance</h3>
            <p>S$ {balance}</p>
            <h4>Current Active</h4>
            {activeWithdraw?.id ? (
              <div className={classes.activeWithdrawal}>
                <p className={classes.date}>
                  {moment(activeWithdraw?.withdraw_date).format("D MMMM YYYY")}
                </p>
                <p className={classes.reference}>{activeWithdraw?.ref_code}</p>
                <p className={classes.chip}>Processing</p>
              </div>
            ) : (
              <h5>None</h5>
            )}
          </div>
          <div>
            <Button
              className={classes.btn_withdraw}
              disabled={
                Boolean(activeWithdraw?.id) ||
                balance < MIN_BALANCE_FOR_WITHDRAW
              }
              onClick={handleOpenModalWithdraw}
            >
              Withdraw
            </Button>
          </div>
        </div>
      </Grid>
      <Grid item md={6} xs={12}>
        <div className={classes.cardRight}>
          <h3>Key things you should know... </h3>
          <ul>
            <li>Withdraw request will be review by our admin</li>
            <li>Only 1 processing withdraw at the time</li>
          </ul>
          {/* <Button>See Details</Button> */}
          <img className={classes.astronaut} src={Astronaut} />
        </div>
      </Grid>
      <Grid item md={12}>
        <TransactionHistory />
      </Grid>
      <ModalWithdraw
        mode="DOUBLE"
        openModalWithdraw={openModalWithdraw}
        handleCloseModalWithdraw={handleCloseModalWithdraw}
        handleOpenModalConfirmWithdraw={handleOpenModalConfirmWithdraw}
      />
      <ModalConfirmWithdraw
        openModalConfirmWithdraw={openModalConfirmWithdraw}
        handleCloseModalConfirmWithdraw={handleCloseModalConfirmWithdraw}
        getShopBalance={getShopBalance}
        getProcessingWithdraw={getWithdrawRequest}
      />
    </Grid>
  );
};

export default Balance;
