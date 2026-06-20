// React
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import usePageUrlQuery from "../../../hooks/usePageUrlQuery";
import {
  getDisputeOrders,
  handleChangePage,
  handleChangeRowsPerPage,
} from "../../../store/disputeOrders/disputeOrderSlice";

// MUI
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import {
  CircularProgress,
  Grid,
  InputAdornment,
  MenuItem,
  Skeleton,
  TablePagination,
  TextField,
} from "@mui/material";

// Styles
import classes from "./DisputeOrders.module.scss";

// Components
import DropdownButton from "../../../components/buttons/DropdownButton/DropdownButton";
import SecondaryButton from "../../../components/buttons/SecondaryButton/SecondaryButton";
import Dropdown from "../../../components/dropdown/Dropdown";
import DisputeItem from "./DisputeItem/DisputeItem";

// Assets
import NoOrderImage from "../../../assets/images/no-orders.png";

// Constant
import {
  DISPUTE_CATEGORIES,
  FULFILLMENT_DROPDOWN,
  IN_PROGRESS_SUB_STATUS,
  SEARCH_DROPDOWN,
} from "./constant/disputeOrdersConstant";

const DisputeOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const urlQuery = usePageUrlQuery();
  const queryStatus = urlQuery.get("status");
  const querySubstatus = urlQuery.get("sub-status");

  const {
    data: disputeOrders,
    page,
    rowsPerPage,
    totalResults,
    isLoading,
  } = useSelector((store) => store?.disputeOrders) || {};

  // Handle category
  const handleChangeCategory = (statusParam, subStatusParam) => {
    const params = new URLSearchParams();
    if (statusParam) params.append("status", statusParam);
    if (subStatusParam) params.append("sub-status", subStatusParam);
    if (statusParam === "DISPUTE_IN_PROGRESS" && !subStatusParam)
      params.append("sub-status", "ONGOING");

    navigate({ pathname: "/dispute-orders", search: params.toString() });
  };

  // Manage order search state
  const [search, setSearch] = useState("");
  const [selectedSearchDropdown, setSelectedSearchDropdown] = useState(0);
  const [anchorSearch, setAnchorSearch] = useState(null);
  const openSearch = Boolean(anchorSearch);
  const handleOpenSearch = (event) => {
    setAnchorSearch(event.currentTarget);
  };
  const handleCloseSearch = () => {
    setAnchorSearch(null);
  };
  const handleChangeSearch = (event) => {
    setSearch(event.target.value);
  };
  const handleClearSearch = () => {
    setSearch("");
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
  const [selectedFulfillmentDropdown, setSelectedFulfillmentDropdown] =
    useState(null);

  const handleClearFilter = () => {
    setSelectedSearchDropdown(0);
    setSelectedFulfillmentDropdown(null);
    setSearch("");
  };

  // Handle change pagination
  const setPage = (e, newPage) => {
    dispatch(handleChangePage(newPage));
  };

  const setRowsPerPage = (e) => {
    dispatch(handleChangeRowsPerPage(e.target.value));
    dispatch(handleChangePage(0));
  };

  useEffect(() => {
    dispatch(
      getDisputeOrders({
        status: querySubstatus || queryStatus,
        limit: rowsPerPage,
        page,
      })
    );
  }, [queryStatus, querySubstatus, page, rowsPerPage]);

  return (
    <Grid container className={classes.content} rowSpacing={2}>
      <Grid item md={12}>
        <h1 data-testid="dispute-page-title">Dispute Orders</h1>
      </Grid>
      <Grid item md={12} xs={12}>
        <div className={classes.categoriesTab}>
          {DISPUTE_CATEGORIES.map((category, index) => (
            <div
              key={index}
              onClick={() => handleChangeCategory(category.param)}
              className={
                queryStatus === category?.param || (!queryStatus && index === 0)
                  ? classes.category__active
                  : classes.category
              }
            >
              <h2>{category.label}</h2>
            </div>
          ))}
        </div>
      </Grid>
      <Grid item md={12} xs={12}>
        {isLoading ? (
          <section>
            <Grid container columnSpacing={3} rowSpacing={2}>
              <Grid item xs={5}>
                <Skeleton variant="rounded" height={30} />
              </Grid>
              <Grid item xs={7}>
                <Skeleton variant="rounded" height={30} width={150} />
              </Grid>
              {Array(3)
                .fill("")
                .map((_, index) => (
                  <Grid key={index} item xs={12}>
                    <Skeleton variant="rounded" height={120} />
                  </Grid>
                ))}
            </Grid>
          </section>
        ) : (
          <section className={classes.disputeContent}>
            <div className={classes.filterSectionNew}>
              <Grid container columnSpacing={1}>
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
                        sx: {
                          minWidth: anchorSearch && anchorSearch.offsetWidth,
                        },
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
                    <TextField
                      className={classes.searchInput}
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
                        "& .MuiInputBase-input": {
                          fontFamily: '"Poppins"',
                          color: "#7a7a7a",
                          fontSize: 12,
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
                    isOpen={openSla}
                    onClick={handleOpenSla}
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
            {queryStatus === "DISPUTE_IN_PROGRESS" && (
              <div className={classes.processingSteps}>
                {IN_PROGRESS_SUB_STATUS.map((subStatus, index) => (
                  <SecondaryButton
                    key={index}
                    onClick={() => {
                      handleChangeCategory(
                        "DISPUTE_IN_PROGRESS",
                        subStatus.param
                      );
                    }}
                    className={
                      querySubstatus === subStatus.param
                        ? classes.btnProcessing__active
                        : classes.btnProcessing
                    }
                    fullWidth
                    startIcon={subStatus.icon}
                  >
                    {subStatus.label}
                  </SecondaryButton>
                ))}
              </div>
            )}
            {disputeOrders?.length > 0 ? (
              <section data-testid="dispute-item-section">
                {disputeOrders?.map((disputeOrder, index) => (
                  <DisputeItem
                    disputeOrder={disputeOrder}
                    queryStatus={queryStatus}
                    querySubstatus={querySubstatus}
                    limit={rowsPerPage}
                    page={page}
                    key={index}
                  />
                ))}
              </section>
            ) : (
              <div
                data-testid="no-dispute-item"
                className={classes.emptyOrders}
              >
                <img
                  style={{ width: "35vw" }}
                  src={NoOrderImage}
                  alt="No orders"
                />
                <h1>No Dispute Orders</h1>
                <h2>There are no dispute orders in current status.</h2>
              </div>
            )}
            <div className={classes.pagination}>
              <TablePagination
                rowsPerPageOptions={[1, 5, 10]}
                component="div"
                count={totalResults}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={setPage}
                onRowsPerPageChange={setRowsPerPage}
                sx={{
                  fontFamily: '"Poppins"',
                  fontSize: 14,
                }}
              />
            </div>
          </section>
        )}
      </Grid>
    </Grid>
  );
};

export default DisputeOrders;
