// React
import axios from "axios";
import { Fragment, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getAllDeliveryLabel } from "../../../api/orders/getAllDeliveryLabel";
import { getAllPicklist } from "../../../api/orders/getAllPickList";
import { getMultipleDeliveryLabel } from "../../../api/orders/getMultipleDeliveryLabel";
import { getMultiplePickList } from "../../../api/orders/getMultiplePickList";
import { axiosInstance } from "../../../config/api";
import { fileDownloader } from "../../../helper/fileDownloader";
import { useInterval } from "../../../hooks/useInterval";
import useNotification from "../../../hooks/useNotification";
import { getNewCancelOrders } from "../../../store/notifications/newCancelOrderSlice";
import { getNewOrders } from "../../../store/notifications/newOrderSlice";

// MUI
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import {
  CircularProgress,
  Grid,
  InputAdornment,
  MenuItem,
  Skeleton,
  Tab,
  TablePagination,
  Tabs,
  TextField,
  styled,
  tabsClasses,
} from "@mui/material";

// Styles
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import NoOrderImage from "../../../assets/images/no-orders.png";
import classes from "./Orders.module.scss";

// Assets
// import { ReactComponent as ExportIcon } from "../../../assets/icons/export.svg";

// Components
import DropdownButton from "../../../components/buttons/DropdownButton/DropdownButton";
import SecondaryButton from "../../../components/buttons/SecondaryButton/SecondaryButton";
import BlueCheckBox from "../../../components/checkbox/BlueCheckBox/BlueCheckBox";
import Dropdown from "../../../components/dropdown/Dropdown";
import OrderItem from "../../../components/orders/OrderItem/OrderItem";
import ModalBulkDeliver from "./ModalBulkDeliver/ModalBulkDeliver";

// Custom Components
const InputTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "0 5px 5px 0",
    "& fieldset": {
      borderColor: "#bcc2ce",
      fontFamily: "Poppins",
    },
    "&:hover fieldset": {
      borderColor: "#bcc2ce",
      fontFamily: "Poppins",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#7e54f1",
      fontFamily: "Poppins",
    },
  },
});

// Component Data
import {
  CATEGORIES,
  DELIVERY_DROPDOWN,
  FULFILLMENT_DROPDOWN,
  ORDER_STATE,
  PROCESSING_SUB_STATUS,
  SEARCH_DROPDOWN,
  TIME_DROPDOWN,
} from "./constant/ordersConstant";

const Orders = () => {
  const axiosCancelToken = useRef();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [_msg, sendNotification] = useNotification();
  const refNoParam = params.get("ref_no");

  const [activeCategory, setActiveCategory] = useState(0);
  const [activeOrderState, setActiveOrderState] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalRow, setTotalRow] = useState(1);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingBulk, setIsLoadingBulk] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isCheckboxAvailable, setIsCheckboxAvailable] = useState(false);
  const [bulkOrderIds, setBulkOrderIds] = useState([]);
  const [processingState, setProcessingState] = useState(0);
  const [selectedTimeDropdown, setSelectedTimeDropdown] = useState(0);
  const [selectedSearchDropdown, setSelectedSearchDropdown] = useState(0);
  const [selectedDeliveryDropdown, setSelectedDeliveryDropdown] = useState([]);
  const [selectedFulfillmentDropdown, setSelectedFulfillmentDropdown] =
    useState(null);
  const { count } = useSelector((state) => state.newCancelOrder);

  // Manage order time dropdown state
  const [anchorTime, setAnchorTime] = useState(null);
  const openTime = Boolean(anchorTime);
  const handleOpenTime = (event) => {
    setAnchorTime(event.currentTarget);
  };
  const handleCloseTime = () => {
    setAnchorTime(null);
  };

  // Manage order search dropdown state
  const [anchorSearch, setAnchorSearch] = useState(null);
  const openSearch = Boolean(anchorSearch);
  const handleOpenSearch = (event) => {
    setAnchorSearch(event.currentTarget);
  };
  const handleCloseSearch = () => {
    setAnchorSearch(null);
  };

  // Manage order delivery dropdown state
  const [anchorDelivery, setAnchorDelivery] = useState(null);
  const openDelivery = Boolean(anchorDelivery);
  const handleOpenDelivery = (event) => {
    setAnchorDelivery(event.currentTarget);
  };
  const handleCloseDelivery = () => {
    setAnchorDelivery(null);
  };

  // Manage order SLA dropdown state
  const [anchorSla, setAnchorSla] = useState(null);
  const openSla = Boolean(anchorSla);
  const handleOpenSla = (event) => {
    setAnchorSla(event.currentTarget);
  };
  const handleCloseSla = () => {
    setAnchorSla(null);
  };

  // Modal bulk deliver state
  const [openModalBulkDeliver, setOpenModalBulkDeliver] = useState(false);
  const handleOpenModalBulkDeliver = () => setOpenModalBulkDeliver(true);
  const handleCloseModalBulkDeliver = () => setOpenModalBulkDeliver(false);

  // Change category
  const handleChangeCategory = (index) => {
    setActiveCategory(index);
  };

  // Change order state
  const handleChangeOrderState = (e, idx) => {
    setActiveOrderState(idx);
    setPage(0);
    handleClearFilter();
    setBulkOrderIds([]);
  };

  const handleChangeSearch = (event) => {
    setSearch(event.target.value);
  };

  const handleClearFilter = () => {
    setSelectedTimeDropdown(0);
    setSelectedSearchDropdown(0);
    setSelectedDeliveryDropdown([]);
    setSelectedFulfillmentDropdown(null);
    setSearch("");
  };

  useEffect(() => {
    if (refNoParam) setSearch(refNoParam);
  }, []);

  const handleClearSearch = () => {
    setSearch("");
    if (refNoParam) navigate("/orders");
  };

  // Get Order Data
  const getOrders = async () => {
    try {
      setIsLoading(true);

      if (axiosCancelToken?.current) {
        axiosCancelToken.current.cancel();
      }

      axiosCancelToken.current = axios.CancelToken.source();

      let deliveries;
      if (selectedDeliveryDropdown.length) {
        deliveries = DELIVERY_DROPDOWN.filter((_delivery, index) =>
          selectedDeliveryDropdown.includes(index)
        ).map((delivery) => delivery.param);
      }

      // Api params
      let params = [];
      if (search) params.push(`search=${encodeURIComponent(search)}`);
      if (search)
        params.push(
          `search_type=${SEARCH_DROPDOWN[selectedSearchDropdown].param}`
        );
      if (ORDER_STATE[activeOrderState].param === "PROCESSING")
        params.push(PROCESSING_SUB_STATUS[processingState]?.searchParam);
      if (selectedDeliveryDropdown.length)
        params.push(`delivery_service=${deliveries.toString()}`);
      if (selectedFulfillmentDropdown !== null)
        params.push(
          `sla_fullfilment=${FULFILLMENT_DROPDOWN[selectedFulfillmentDropdown].param}`
        );
      params.push(`page=${page + 1}`);
      params.push(`limit=${rowsPerPage}`);
      params.push(`sort_by=${TIME_DROPDOWN[selectedTimeDropdown].param}`);

      const allParams = params.join("&");

      // Fetch data
      let url =
        activeOrderState !== 0
          ? activeOrderState === 6
            ? `/shop-orders?status[in]=ORDER_CANCEL&status[in]=EXPIRED&${allParams}`
            : `/shop-orders?status=${ORDER_STATE[activeOrderState].param}&${allParams}`
          : `/shop-orders?${allParams}`;

      const { data } = await axiosInstance.get(url, {
        cancelToken: axiosCancelToken?.current?.token,
      });

      // Used when redirected from balance page
      if (refNoParam && data?.results?.length > 1)
        throw new Error("View order detail mode");

      setOrders(data.results);
      setTotalRow(data.totalResults);
    } catch (error) {
      console.error(error, "err");
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Determine checkbox available or not
  const getCheckbox = () => {
    const orderStateWithCheckbox = [1, 2];
    orderStateWithCheckbox.includes(activeOrderState)
      ? setIsCheckboxAvailable(true)
      : setIsCheckboxAvailable(false);
  };

  const handleCheckOrderItem = (e, itemId) => {
    if (e.target.checked) {
      const _bulkOrderIds = [...bulkOrderIds, itemId];
      setBulkOrderIds(_bulkOrderIds);
    } else {
      const _bulkOrderIds = bulkOrderIds.filter(
        (orderId) => orderId !== itemId
      );
      setBulkOrderIds(_bulkOrderIds);
    }
  };

  const handleCheckAllOrderItem = (e) => {
    if (e.target.checked) {
      const _bulkOrderIds = orders.map((item) => item.id);
      setBulkOrderIds(_bulkOrderIds);
    } else {
      setBulkOrderIds([]);
    }
  };

  const handleBulkAction = async ({ parentState, childState }) => {
    try {
      setIsLoadingBulk(true);
      if (parentState === "PROCESSING" && childState === "READY_TO_DELIVER")
        return handleOpenModalBulkDeliver();

      let action;

      switch (true) {
        case parentState === "PENDING":
          action = "approve";
          break;
        case parentState === "PROCESSING" && childState === "PACKING":
          action = "finish-packing";
          break;
      }

      await axiosInstance.post(`/shop-orders/bulk/${action}`, {
        order_ids: bulkOrderIds,
      });

      setBulkOrderIds([]);
      sendNotification({
        msg: "Order items updated successfully",
        variant: "success",
      });
      await getOrders();
    } catch (error) {
      sendNotification({
        msg:
          error.response.status === 400
            ? error?.response?.data?.data?.message
            : "Failed to update order status",
        variant: "error",
      });
    } finally {
      setIsLoadingBulk(false);
    }
  };

  const handlePrintAwb = async () => {
    try {
      setIsLoadingBulk(true);
      await getMultipleDeliveryLabel(bulkOrderIds).then((pdfBlob) => {
        fileDownloader(pdfBlob, `Smart Apes Bulk Delivery Labels.pdf`);
      });
    } catch (error) {
      sendNotification({
        msg: "Unable to download label, please try again later",
        variant: "error",
      });
    } finally {
      setIsLoadingBulk(false);
    }
  };

  const handlePrintAllAwb = async () => {
    try {
      setIsLoadingBulk(true);
      await getAllDeliveryLabel().then((pdfBlob) => {
        fileDownloader(pdfBlob, `Smart Apes Processing AWB.pdf`);
      });
    } catch (error) {
      const errorResponse = JSON.parse(error.message);
      if (errorResponse.code === 400) {
        sendNotification({
          msg: errorResponse?.data?.message,
          variant: "info",
        });
      } else {
        sendNotification({
          msg: "Unable to download label, please try again later",
          variant: "error",
        });
      }
    } finally {
      setIsLoadingBulk(false);
    }
  };

  const handlePrintPicklist = async () => {
    try {
      setIsLoadingBulk(true);
      await getMultiplePickList(bulkOrderIds).then((pdfBlob) => {
        fileDownloader(pdfBlob, `Smart Apes Bulk Pick List.pdf`);
      });
    } catch (error) {
      sendNotification({
        msg: "Unable to download pick list, please try again later",
        variant: "error",
      });
    } finally {
      setIsLoadingBulk(false);
    }
  };

  const handlePrintAllPicklist = async () => {
    try {
      setIsLoadingBulk(true);
      await getAllPicklist().then((pdfBlob) => {
        fileDownloader(pdfBlob, `Smart Apes Processing Pick Lists.pdf`);
      });
    } catch (error) {
      const errorResponse = JSON.parse(error.message);
      if (errorResponse.code === 400) {
        sendNotification({
          msg: errorResponse?.data?.message,
          variant: "info",
        });
      } else {
        sendNotification({
          msg: "Unable to download label, please try again later",
          variant: "error",
        });
      }
    } finally {
      setIsLoadingBulk(false);
    }
  };

  const handlePrintInvoice = () => {
    setIsLoadingBulk(true);
    const paramIds = bulkOrderIds?.join(";");
    window.open(`/invoices/${paramIds}`, "_blank", "noreferrer");
    setIsLoadingBulk(false);
  };

  useEffect(() => {
    dispatch(getNewCancelOrders());
    getCheckbox();

    if (search) {
      const timeOutId = setTimeout(() => {
        getOrders();
      }, 400);
      return () => clearTimeout(timeOutId);
    } else {
      getOrders();
    }
    //eslint-disable-next-line
  }, [
    activeOrderState,
    processingState,
    selectedTimeDropdown,
    selectedDeliveryDropdown,
    selectedFulfillmentDropdown,
    page,
    rowsPerPage,
    search,
  ]);

  useEffect(() => {
    dispatch(getNewOrders());
  }, []); //eslint-disable-line

  // Handle change pagination
  const handleChangePage = (e, newPage) => {
    setPage(newPage);
    window.scrollTo(0, 100);
  };

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(e.target.value);
    setPage(0);
  };

  const bulkAction = {
    PENDING: [
      {
        label: "Bulk Approve",
        action({ parentState, childState }) {
          handleBulkAction({ parentState, childState });
        },
      },
    ],
    PACKING: [
      {
        label: "Bulk Packing",
        action({ parentState, childState }) {
          handleBulkAction({ parentState, childState });
        },
      },
      {
        label: "Print AWB",
        action() {
          handlePrintAwb();
        },
      },
      {
        label: "Print PickList",
        action() {
          handlePrintPicklist();
        },
      },
      {
        label: "Print Invoice",
        action() {
          handlePrintInvoice();
        },
      },
    ],
    READY_TO_DELIVER: [
      {
        label: "Bulk Deliver",
        action({ parentState, childState }) {
          handleBulkAction({ parentState, childState });
        },
      },
      {
        label: "Print AWB",
        action() {
          handlePrintAwb();
        },
      },
      {
        label: "Print PickList",
        action() {
          handlePrintPicklist();
        },
      },
      {
        label: "Print Invoice",
        action() {
          handlePrintInvoice();
        },
      },
    ],
    WAITING_FOR_PICKUP: [
      {
        label: "Print AWB",
        action() {
          handlePrintAwb();
        },
      },
      {
        label: "Print PickList",
        action() {
          handlePrintPicklist();
        },
      },
      {
        label: "Print Invoice",
        action() {
          handlePrintInvoice();
        },
      },
    ],
  };

  const BulkButtons = ({ parentState, childState }) => {
    switch (true) {
      case parentState === "PENDING":
        return bulkAction[parentState]?.map((button, index) => (
          <div key={index}>
            <SecondaryButton
              onClick={() => button.action({ parentState, childState })}
            >
              {button.label} ({bulkOrderIds.length})
            </SecondaryButton>
          </div>
        ));
      case parentState === "PROCESSING":
        return bulkAction[childState]?.map((button, index) => (
          <div key={index}>
            <SecondaryButton
              onClick={() => button.action({ parentState, childState })}
            >
              {button.label} ({bulkOrderIds.length})
            </SecondaryButton>
          </div>
        ));
    }
  };

  // Get new orders every x seconds
  useInterval(() => !isModalOpen && getOrders(), 1000 * 60 * 2);
  useInterval(
    () => !isModalOpen && dispatch(getNewCancelOrders()),
    1000 * 60 * 2
  );

  return (
    <Grid container className={classes.content}>
      <Grid item md={12}>
        <h1>Orders</h1>
      </Grid>
      {/* Categories Tab */}
      <Grid item md={12} xs={12}>
        <div className={classes.categoriesTab}>
          {CATEGORIES.map((item, index) => (
            <div
              key={index}
              onClick={() => handleChangeCategory(index)}
              className={classes.category}
            >
              <img
                style={{ filter: activeCategory !== index && "grayscale(90%)" }}
                src={item.icon}
                alt={item.label}
              />
              <h2 style={{ color: activeCategory === index && "#333333" }}>
                {item.label}
              </h2>
            </div>
          ))}
        </div>
      </Grid>
      {/* Order State Tab */}
      <Grid item md={12} xs={12}>
        <div className={classes.orderStates}>
          <Tabs
            value={activeOrderState}
            onChange={handleChangeOrderState}
            variant="scrollable"
            scrollButtons
            className={classes.orderState}
            textColor="inherit"
            TabIndicatorProps={{
              sx: { background: "none" },
            }}
            sx={{
              [`& .${tabsClasses.scrollButtons}`]: {
                "&.Mui-disabled": { opacity: 0.2 },
              },
            }}
          >
            {ORDER_STATE.map((item, index) => (
              <Tab
                className={classes.tabItem}
                key={index}
                label={
                  <div>
                    {item.param === "ORDER_CANCEL" ? (
                      <Fragment>
                        {item.label}{" "}
                        {count > 0 && (
                          <div className={classes.cancelCount}>
                            {count > 99 ? "99+" : count}
                          </div>
                        )}
                      </Fragment>
                    ) : (
                      item.label
                    )}
                  </div>
                }
              />
            ))}
          </Tabs>
        </div>
      </Grid>
      <Grid item md={12} xs={12}>
        <div className={classes.filterSectionNew}>
          <Grid container columnSpacing={1}>
            <Grid item xs={2} md={2}>
              <DropdownButton
                fullWidth
                isOpen={openTime}
                onClick={handleOpenTime}
              >
                {TIME_DROPDOWN[selectedTimeDropdown].label}
              </DropdownButton>
              <Dropdown
                anchorEl={anchorTime}
                open={openTime}
                onClose={handleCloseTime}
                MenuListProps={{
                  sx: { minWidth: anchorTime && anchorTime.offsetWidth },
                }}
              >
                {TIME_DROPDOWN.map((dropdownItem, index) => (
                  <MenuItem
                    key={index}
                    onClick={() => {
                      setSelectedTimeDropdown(index);
                      handleCloseTime();
                    }}
                    divider={index < TIME_DROPDOWN.length}
                  >
                    <h5>{dropdownItem.label}</h5>
                  </MenuItem>
                ))}
              </Dropdown>
            </Grid>
            <Grid item xs={4.5} md={4.5}>
              <div className={classes.searchBar}>
                <DropdownButton
                  fullWidth
                  isOpen={openSearch}
                  onClick={handleOpenSearch}
                >
                  {SEARCH_DROPDOWN[selectedSearchDropdown].label}
                </DropdownButton>
                <Dropdown
                  anchorEl={anchorSearch}
                  open={openSearch}
                  onClose={handleCloseSearch}
                  MenuListProps={{
                    sx: { minWidth: anchorSearch && anchorSearch.offsetWidth },
                  }}
                >
                  {SEARCH_DROPDOWN.map((dropdownItem, index) => (
                    <MenuItem
                      key={index}
                      onClick={() => {
                        setSelectedSearchDropdown(index);
                        handleCloseSearch();
                      }}
                      divider={index < SEARCH_DROPDOWN.length}
                    >
                      <h5>{dropdownItem.label}</h5>
                    </MenuItem>
                  ))}
                </Dropdown>
                <InputTextField
                  autoComplete="off"
                  placeholder="Search"
                  variant="outlined"
                  size="small"
                  fullWidth
                  value={search}
                  onChange={handleChangeSearch}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        {isLoading ? (
                          <CircularProgress
                            sx={{ color: "#7E54F1" }}
                            size={21}
                          />
                        ) : search ? (
                          <CloseIcon
                            sx={{ cursor: "pointer" }}
                            onClick={handleClearSearch}
                          />
                        ) : (
                          <SearchIcon />
                        )}
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    fontSize: "1.9em",
                    "& .MuiFormLabel-root": {
                      color: "#7a7a7a",
                      fontFamily: '"Poppins"',
                      fontSize: 12,
                    },
                    "& .MuiInputBase-input": {
                      fontFamily: '"Poppins"',
                      color: "#7a7a7a",
                      fontSize: 12,
                    },
                    "& .MuiFormLabel-root.Mui-focused": {
                      color: "#7a7a7a",
                      fontFamily: '"Poppins"',
                    },
                    "& .MuiSvgIcon-root": {
                      color: "#774bf0",
                    },
                  }}
                />
              </div>
            </Grid>
            <Grid item xs={2} md={2}>
              <DropdownButton
                fullWidth
                isOpen={openDelivery}
                onClick={handleOpenDelivery}
              >
                Delivery Services
              </DropdownButton>
              <Dropdown
                anchorEl={anchorDelivery}
                open={openDelivery}
                onClose={handleCloseDelivery}
                MenuListProps={{
                  sx: {
                    minWidth: anchorDelivery && anchorDelivery.offsetWidth,
                  },
                }}
              >
                {DELIVERY_DROPDOWN.map((dropdownItem, index) => (
                  <MenuItem
                    key={index}
                    onClick={() => {
                      if (selectedDeliveryDropdown.includes(index)) {
                        const _selectedDelivery =
                          selectedDeliveryDropdown.filter(
                            (item) => item !== index
                          );
                        setSelectedDeliveryDropdown(_selectedDelivery);
                      } else {
                        const _selectedDelivery = [
                          ...selectedDeliveryDropdown,
                          index,
                        ];
                        setSelectedDeliveryDropdown(_selectedDelivery);
                      }
                    }}
                    divider={index < DELIVERY_DROPDOWN.length}
                  >
                    <BlueCheckBox
                      readOnly
                      checked={selectedDeliveryDropdown?.includes(index)}
                      className={classes.deliveryCheckbox}
                    />
                    <h5>{dropdownItem.label}</h5>
                  </MenuItem>
                ))}
              </Dropdown>
            </Grid>
            <Grid item xs={2} md={2}>
              <DropdownButton
                fullWidth
                isOpen={openSla}
                onClick={handleOpenSla}
                disabled={
                  !["PENDING", "PROCESSING"].includes(
                    ORDER_STATE[activeOrderState]?.param
                  ) ||
                  PROCESSING_SUB_STATUS[processingState].label === "To Handover"
                }
              >
                {FULFILLMENT_DROPDOWN[selectedFulfillmentDropdown]?.label ??
                  "Fulfillment SLA"}
              </DropdownButton>
              <Dropdown
                anchorEl={anchorSla}
                open={openSla}
                onClose={handleCloseSla}
                MenuListProps={{
                  sx: { minWidth: anchorSla && anchorSla.offsetWidth },
                }}
              >
                {FULFILLMENT_DROPDOWN.map((dropdownItem, index) => (
                  <MenuItem
                    key={index}
                    onClick={() => {
                      setSelectedFulfillmentDropdown(index);
                      handleCloseSla();
                    }}
                    divider={index < FULFILLMENT_DROPDOWN.length}
                  >
                    <h5>{dropdownItem.label}</h5>
                  </MenuItem>
                ))}
              </Dropdown>
            </Grid>
            <Grid className={classes.btnClear} item xs={1.5} md={1.5}>
              <SecondaryButton onClick={handleClearFilter} fullWidth>
                Clear Filter
              </SecondaryButton>
            </Grid>
          </Grid>
        </div>
      </Grid>
      {ORDER_STATE[activeOrderState]?.param === "PROCESSING" && (
        <Grid item md={12} xs={12}>
          <div className={classes.processingSteps}>
            {PROCESSING_SUB_STATUS.map((processing, index) => (
              <SecondaryButton
                key={index}
                onClick={() => {
                  setProcessingState(index);
                  setBulkOrderIds([]);
                }}
                className={
                  index === processingState
                    ? classes.btnProcessing__active
                    : classes.btnProcessing
                }
                fullWidth
                startIcon={processing.icon}
              >
                {processing.label}
              </SecondaryButton>
            ))}
          </div>
        </Grid>
      )}
      <Grid item md={12}>
        <div className={classes.ordersContainer}>
          <div className={classes.orderMassAction}>
            {isCheckboxAvailable && orders.length ? (
              <div className={classes.selectAll}>
                <BlueCheckBox
                  id="selectAllOrder"
                  checked={bulkOrderIds.length === orders.length}
                  onChange={handleCheckAllOrderItem}
                />
                <label htmlFor="selectAllOrder">Select All</label>
                {bulkOrderIds.length > 1 && (
                  <BulkButtons
                    parentState={ORDER_STATE[activeOrderState]?.param}
                    childState={PROCESSING_SUB_STATUS[processingState]?.param}
                  />
                )}
                {isLoadingBulk && <CircularProgress size={20} />}
              </div>
            ) : (
              <div></div>
            )}
            {ORDER_STATE[activeOrderState].param === "PROCESSING" && (
              <div className={classes.buttonsPrintAll}>
                <SecondaryButton
                  disabled={isLoadingBulk}
                  onClick={handlePrintAllPicklist}
                >
                  Print All Pick List
                </SecondaryButton>
                <SecondaryButton
                  disabled={isLoadingBulk}
                  onClick={handlePrintAllAwb}
                >
                  Print All AWB
                </SecondaryButton>
              </div>
            )}
          </div>

          {isLoading ? (
            <>
              <div className={classes.containerSkeleton}>
                <Skeleton className={classes.skeleton} variant="rounded" />
              </div>
              <div className={classes.containerSkeleton}>
                <Skeleton className={classes.skeleton} variant="rounded" />
              </div>
              <div className={classes.containerSkeleton}>
                <Skeleton className={classes.skeleton} variant="rounded" />
              </div>
            </>
          ) : (
            <>
              {orders.length > 0 ? (
                <>
                  <div style={{ marginTop: "1em" }}>
                    {orders?.map((item, index) => (
                      <OrderItem
                        key={index}
                        orderData={item}
                        getOrders={getOrders}
                        refNoParam={refNoParam}
                        isCheckboxAvailable={isCheckboxAvailable}
                        bulkOrderIds={bulkOrderIds}
                        handleCheckOrderItem={handleCheckOrderItem}
                        setIsModalOpen={setIsModalOpen}
                      />
                    ))}
                  </div>
                  <div className={classes.pagination}>
                    <TablePagination
                      rowsPerPageOptions={[1, 5, 10]}
                      component="div"
                      count={totalRow}
                      rowsPerPage={rowsPerPage}
                      page={page}
                      onPageChange={handleChangePage}
                      onRowsPerPageChange={handleChangeRowsPerPage}
                      sx={{
                        color: "#7a7a7a",
                        fontFamily: '"Poppins"',
                        fontSize: 14,
                        border: "1px solid #f3f3f3",
                        borderRadius: "5px",
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className={classes.emptyOrders}>
                  <img
                    style={{ width: "35vw" }}
                    src={NoOrderImage}
                    alt="No orders"
                  />
                  <h1>No Orders</h1>
                  <h2 style={{ color: "#9F9F9F" }}>
                    There are no orders in current status.
                  </h2>
                </div>
              )}
            </>
          )}
        </div>
      </Grid>
      <ModalBulkDeliver
        openModalBulkDeliver={openModalBulkDeliver}
        handleCloseModalBulkDeliver={handleCloseModalBulkDeliver}
        orders={orders}
        bulkOrderIds={bulkOrderIds}
        getOrders={getOrders}
        setBulkOrderIds={setBulkOrderIds}
      />
    </Grid>
  );
};

export default Orders;
