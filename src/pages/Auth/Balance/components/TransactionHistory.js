// React
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { currencyFormatter } from "../../../../helper/currencyFormatter";
import useNotification from "../../../../hooks/useNotification";

// Helper
import { getBalanceExcel } from "../../../../api/balance/getBalanceExcel";
import { getPickupSummary } from "../../../../api/orders/getPickupSummary";
import { getRequestDetails } from "../../../../api/withdraw/getRequestDetails";
import { fileDownloader } from "../../../../helper/fileDownloader";
import {
  TRANSACTION_SORT_OPTIONS,
  getBalanceTransactions,
} from "../../../../store/balance/balanceTransactionsSlice";

// Styles
import classes from "./TransactionHistory.module.scss";

// MUI
import {
  CircularProgress,
  Divider,
  Menu,
  MenuItem,
  Skeleton,
  TablePagination,
} from "@mui/material";

// Components
import SearchBox from "../../../../components/SearchBox/SearchBox";
import SecondaryButton from "../../../../components/buttons/SecondaryButton/SecondaryButton";
import ModalDetailReference from "./modals/ModalDetailReference";
import ModalFilterTransaction from "./modals/ModalFilterTransaction";
import ModalIncomeDetails from "./modals/ModalIncomeDetails";
import ModalPickupDetails from "./modals/ModalPickupDetails";

// Assets
import { ReactComponent as ExportIcon } from "../../../../assets/icons/export.svg";
import { ReactComponent as FilterIcon } from "../../../../assets/icons/filter.svg";
import { ReactComponent as SortIcon } from "../../../../assets/icons/sort.svg";
import { ReactComponent as NoTransactionIllustration } from "../../../../assets/images/no-transaction.svg";

const TransactionHistory = () => {
  const dispatch = useDispatch();
  const userData = useSelector((store) => store.auth);
  const bankData = useSelector((store) => store.getBankList);
  const { transactions, loading: isLoadingTransactions } =
    useSelector((store) => store.balanceTransactions) || {};
  const [_msg, sendNotification] = useNotification();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [withdrawDetails, setWithdrawDetails] = useState({});
  const [incomeDetails, setIncomeDetails] = useState({});
  const [pickupFeeDetails, setPickupFeeDetails] = useState({});
  const [isLoadingExport, setIsLoadingExport] = useState(false);

  // Modal detail reference state
  const [openModalDetailReference, setOpenModalDetailReference] =
    useState(false);
  const handleOpenModalDetailReference = () =>
    setOpenModalDetailReference(true);
  const handleCloseModalDetailReference = () =>
    setOpenModalDetailReference(false);

  // Modal filter state
  const [filterType, setFilterType] = useState();
  const [filterStatus, setFilterStatus] = useState();
  const [openModalFilter, setOpenModalFilter] = useState(false);
  const handleOpenModalFilter = () => setOpenModalFilter(true);
  const handleCloseModalFilter = () => setOpenModalFilter(false);

  // Modal income details state
  const [openModalIncome, setOpenModalIncome] = useState(false);
  const handleOpenModalIncome = () => setOpenModalIncome(true);
  const handleCloseModalIncome = () => setOpenModalIncome(false);

  // Modal pickup delivery details state
  const [openModalPickup, setOpenModalPickup] = useState(false);
  const handleOpenModalPickup = () => setOpenModalPickup(true);
  const handleCloseModalPickup = () => setOpenModalPickup(false);

  // Sort
  const [sortValue, setSortValue] = useState("");
  const [anchorSort, setAnchorSort] = useState(null);
  const openSort = Boolean(anchorSort);
  const handleOpenSort = (event) => {
    setAnchorSort(event.currentTarget);
  };
  const handleCloseSort = () => {
    setAnchorSort(null);
  };

  const handleChangeSearch = (event) => {
    setSearch(event.target.value);
  };

  const handleClearSearch = () => {
    setSearch("");
  };

  const handleChangePage = (e, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(e.target.value);
    setPage(0);
  };

  const handleSelectSort = (val) => {
    setSortValue(val);
    handleCloseSort();
  };

  const getTransactions = async () => {
    dispatch(
      getBalanceTransactions({
        shopId: userData.shopData.id,
        status: filterStatus?.param,
        search,
        type: filterType?.param,
        sort: sortValue,
        page: page + 1,
        limit: rowsPerPage,
      })
    );
  };

  useEffect(() => {
    if (search) {
      const timeOutId = setTimeout(() => {
        getTransactions();
      }, 400);
      return () => clearTimeout(timeOutId);
    } else {
      getTransactions();
    }
  }, [sortValue, page, rowsPerPage, search]);

  const handleSeeTransactionDetails = (transaction) => {
    switch (transaction?.trans_type) {
      case "WITHDRAW":
        return handleSeeWithdrawDetails(transaction?.ref_id);
      case "SALE":
        return handleSeeIncomeDetails(transaction);
      case "PICKUP_FEE":
        return handleSeePickupFeeDetails(transaction?.ref_id);
      default:
        break;
    }
  };

  const handleSeeWithdrawDetails = async (requestId) => {
    try {
      setWithdrawDetails({});
      handleOpenModalDetailReference();
      const transactionDetails = await getRequestDetails(
        userData.shopData.id,
        requestId
      );

      if (transactionDetails.status === 200) {
        const withdrawBank = bankData.data.find(
          (item) => item.id === transactionDetails?.data?.withdraw_bank_id
        );

        setWithdrawDetails({ ...transactionDetails.data, withdrawBank });
      }
    } catch (error) {
      sendNotification({
        msg: "Unable to get withdraw details",
        variant: "error",
      });
      handleCloseModalDetailReference();
    }
  };

  const handleSeeIncomeDetails = (transaction) => {
    setIncomeDetails({});
    const { details } = transaction || {};

    const incomeData = {
      refNumber: transaction?.ref_number,
      orderPrice: currencyFormatter({ value: details?.total_amount }),
      productPrice: currencyFormatter({
        value: details?.total_item_base_price,
      }),
      discountPrice: currencyFormatter({
        value: details?.total_discount_price,
        isNegative: true,
      }),
      shippingFee: currencyFormatter({
        value: details?.delivery_fee,
      }),
      sellerFee: currencyFormatter({
        value: details?.total_seller_fee_price,
        isNegative: true,
      }),
      totalIncome: currencyFormatter({ value: details?.total_seller_amount }),
      deliveryService: details?.delivery_service_name,
    };

    setIncomeDetails(incomeData);
    handleOpenModalIncome();
    // window.open(`/orders?ref_no=${transaction?.ref_number}`);
  };

  const handleSeePickupFeeDetails = async (transactionId) => {
    try {
      setPickupFeeDetails({});
      handleOpenModalPickup();
      const pickupSummary = await getPickupSummary(transactionId, "deducted");

      setPickupFeeDetails(pickupSummary?.data);
    } catch (error) {
      sendNotification({
        msg: "Unable to get withdraw details",
        variant: "error",
      });
      handleCloseModalPickup();
    }
  };

  const handleExportExcel = async () => {
    try {
      setIsLoadingExport(true);
      await getBalanceExcel(
        filterStatus?.param,
        filterType?.param,
        sortValue
      ).then((file) => {
        fileDownloader(file, `Smart Apes Balance Transaction History.xlsx`);
      });
    } catch (error) {
      sendNotification({
        msg: "Unable to download transaction history, please try again later",
        variant: "error",
      });
    } finally {
      setIsLoadingExport(false);
    }
  };

  if (isLoadingTransactions) {
    return (
      <div>
        <Skeleton variant="rounded" height={150} />
      </div>
    );
  }

  return (
    <section className={classes.containerTransaction}>
      <div className={classes.header}>
        <div>
          <h3>Transaction History</h3>
          <h4>See all of your transaction history</h4>
        </div>
        <div className={classes.querySection}>
          <SecondaryButton
            onClick={handleOpenModalFilter}
            startIcon={<FilterIcon />}
          >
            Filter
          </SecondaryButton>
          <SecondaryButton onClick={handleOpenSort} startIcon={<SortIcon />}>
            Sort
          </SecondaryButton>
          <Menu
            anchorEl={anchorSort}
            open={openSort}
            onClose={handleCloseSort}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
          >
            {TRANSACTION_SORT_OPTIONS.map((item, index) => (
              <div key={index}>
                <MenuItem
                  sx={{
                    fontWeight: sortValue === item.query ? "700" : "300",
                  }}
                  onClick={() => handleSelectSort(item.query)}
                >
                  <p>{item.label}</p>
                </MenuItem>
                {index < TRANSACTION_SORT_OPTIONS.length - 1 && <Divider />}
              </div>
            ))}
          </Menu>
          <SecondaryButton
            onClick={handleExportExcel}
            startIcon={
              isLoadingExport ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <ExportIcon />
              )
            }
          >
            Export to Excel
          </SecondaryButton>
          <SearchBox
            value={search}
            onChange={handleChangeSearch}
            placeholder="Search"
            variant="outlined"
            clearSearch={handleClearSearch}
          />
        </div>
      </div>
      {transactions?.results?.length > 0 ? (
        <div className={classes.transactionSection}>
          <table>
            <thead>
              <tr>
                <th>Transaction Date</th>
                <th>References Number</th>
                <th>Transaction Type</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            {transactions?.results?.length > 0 ? (
              <tbody>
                {transactions?.results?.map((transaction, index) => (
                  <tr key={index}>
                    <td>{transaction?.trans_date}</td>
                    <td>
                      <span
                        onClick={() => handleSeeTransactionDetails(transaction)}
                        className={classes.refNumber}
                      >
                        {transaction?.ref_number}
                      </span>
                    </td>
                    <td>{transaction?.trans_type_label}</td>
                    <td>{transaction?.amount_string || "S$0.00"}</td>
                    <td>
                      <span
                        className={`${
                          classes[`status__${transaction?.status}`]
                        }`}
                      >
                        {transaction?.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            ) : (
              <tbody>
                <tr>
                  <td colSpan={5}>
                    There are no transaction history at the moment
                  </td>
                </tr>
              </tbody>
            )}
          </table>
          <div className={classes.paginationSection}>
            <p className={classes.paginationDesc}>
              {/* Showing 1 to 5 of {transactions.total_results} entries */}
            </p>
            <TablePagination
              className={classes.pagination}
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={transactions.total_results || 0}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </div>
        </div>
      ) : (
        <div className={classes.noTransaction}>
          <NoTransactionIllustration />
          <h3>No Transaction</h3>
          <h5>
            No Data at this time. We don’t see any records from your transaction
            history
          </h5>
        </div>
      )}

      <ModalDetailReference
        openModalDetailReference={openModalDetailReference}
        handleCloseModalDetailReference={handleCloseModalDetailReference}
        transactionDetails={withdrawDetails}
      />
      <ModalFilterTransaction
        openModal={openModalFilter}
        handleCloseModal={handleCloseModalFilter}
        filterType={filterType}
        setFilterType={setFilterType}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        getTransactions={getTransactions}
      />
      <ModalIncomeDetails
        openModal={openModalIncome}
        handleCloseModal={handleCloseModalIncome}
        transactionDetails={incomeDetails}
      />
      <ModalPickupDetails
        openModal={openModalPickup}
        handleCloseModal={handleCloseModalPickup}
        pickupSummary={pickupFeeDetails}
      />
    </section>
  );
};

export default TransactionHistory;
