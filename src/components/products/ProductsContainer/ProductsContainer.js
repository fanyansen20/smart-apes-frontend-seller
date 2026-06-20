//React
import { useEffect, useState } from "react";

// MUI
import {
  Grid,
  Button,
  TextField,
  InputAdornment,
  Checkbox,
  styled,
  TablePagination,
  Skeleton,
  CircularProgress,
  Menu,
  MenuItem,
  Divider,
  Badge,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";

// Assets
import { ReactComponent as FilterIcon } from "../../../assets/icons/filter.svg";
import { ReactComponent as SortIcon } from "../../../assets/icons/sort.svg";

//CSS
import classes from "./ProductsContainer.module.scss";

// Image
import { ReactComponent as NoProduct } from "../../../assets/images/no-products.svg";
import { Box } from "@mui/system";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductsByShopId } from "../../../store/getProductsByShopId/getProductsByShopIdSlice";

// Components
import ModalFilterProducts from "../ModalFilterProducts/ModalFilterProducts";
import ModalProductSettings from "../ModalProductSettings/ModalProductSettings";
import ProductItem from "./ProductItem/ProductItem";

//Categories
const categories = [
  { label: "All Products", type: null },
  // { label: "Physical Products", type: "physical" },
  // { label: "Digital Products", type: "digital" },
  // { label: "Tuition Services", type: "tuition" },
  // { label: "Online Courses", type: "course" },
];

// Sorting
const sortItem = [
  { label: "Newest Product", query: "created_at:desc" },
  { label: "Price: High to Low", query: "price:desc" },
  { label: "Price: Low to High", query: "price:asc" },
  { label: "Stock: High to Low", query: "total_stock:desc" },
  { label: "Stock: Low to High", query: "total_stock:asc" },
];

// Custom Components
const InputTextField = styled(TextField)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "5px",
    "& fieldset": {
      borderColor: "#D7D7D7",
      fontFamily: "Poppins",
    },
    "&:hover fieldset": {
      borderColor: "#D7D7D7",
      fontFamily: "Poppins",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#D7D7D7",
      fontFamily: "Poppins",
    },
  },
});

const FilterButton = styled(Button)({
  fontFamily: ['"Poppins"', "Roboto"].join(","),
  fontWeight: "700",
  fontSize: "10px",
  color: "#7E54F1",
  border: "1.1px solid #7E54F1",
  textTransform: "none",
  borderRadius: "5px",
  "&:hover": {
    borderColor: "#7E54F1",
  },
});

function ProductsContainer() {
  const dispatch = useDispatch();
  const {
    data: allProductsData,
    status: allProductsStatus,
    total_results: allProductsTotalResults,
  } = useSelector((state) => state.getProductsByShopId);
  const { id: shop_id } = useSelector(
    (state) => state?.auth?.authData?.shop || {}
  );
  const [active, setActive] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [checkAll, setCheckAll] = useState(false);

  // Sort dropdown state
  const [anchorSort, setAnchorSort] = useState(null);
  const openSort = Boolean(anchorSort);
  const handleOpenSort = (event) => {
    setAnchorSort(event.currentTarget);
  };
  const handleCloseSort = () => {
    setAnchorSort(null);
  };

  // Modal filter state
  const [openModal, setOpenModal] = useState(false);
  const handleOpenModal = () => setOpenModal(true);
  const handleCloseModal = () => setOpenModal(false);

  // Modal product settings
  const [openModalSettings, setOpenModalSettings] = useState(false);
  const handleOpenModalSettings = () => setOpenModalSettings(true);
  const handleCloseModalSettings = () => setOpenModalSettings(false);
  const [productItem, setProductItem] = useState();

  // Filter & sort state
  const [selectedStock, setSelectedStock] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [sortValue, setSortValue] = useState("");
  const [totalFilter, setTotalFilter] = useState(0);

  const handleSelectStock = (e) => {
    setSelectedStock(e.target.value);
  };

  const handleSelectSort = (val) => {
    setSortValue(val);
    setPage(0);
    handleCloseSort();
  };

  const handleChangeCategory = (index, type) => {
    setActive(index);
    setCategory(type);
    setPage(0);
    setRowsPerPage(10);
  };

  const handleChangeSearch = (event) => {
    setPage(0);
    setSearch(event.target.value);
  };

  const handleClearSearch = () => {
    setSearch("");
    setPage(0);
  };

  const handleCheckAll = (e) => {
    let value = e.target.checked;
    setCheckAll(value);

    const productsData = [...products];
    productsData.map((item) => (item.checked = value));
    setProducts(productsData);
  };

  const handleCheckProduct = (e, index) => {
    const productsData = [...products];
    productsData[index].checked = e.target.checked;
    setProducts(productsData);
  };

  const handleChangePage = (e, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(e.target.value);
    setPage(0);
  };

  const handleSeeProduct = (productId) => {
    window.open(`/product/${productId}`, "_blank", "noreferrer");
  };

  const handleShowProductSettings = (value) => {
    setProductItem(value);
    handleOpenModalSettings();
  };

  const getProducts = async () => {
    dispatch(
      fetchProductsByShopId({
        shop_id,
        category,
        search,
        category_tree: selectedCategory ? selectedCategory : "",
        status: selectedStatus?.query ? selectedStatus.query : "",
        minPrice,
        maxPrice,
        stock: selectedStock,
        page: page + 1,
        limit: rowsPerPage,
        sort: sortValue,
      })
    );
  };

  useEffect(() => {
    if (search) {
      const timeOutId = setTimeout(() => {
        getProducts();
      }, 400);
      return () => clearTimeout(timeOutId);
    } else {
      getProducts();
    }
  }, [search, category, page, rowsPerPage, sortValue]); //eslint-disable-line

  return (
    <Grid container className={classes.container}>
      <Grid item className={classes.categoryTab} md={6.7}>
        {categories.map((item, index) => (
          <p
            style={{ color: active === index && "#333333" }}
            onClick={() => handleChangeCategory(index, item.type)}
            key={index}
          >
            {item.label}
          </p>
        ))}
      </Grid>
      <Grid item className={classes.filterProducts} md={5.3}>
        <div className={classes.searchBar}>
          <InputTextField
            placeholder="Search"
            variant="outlined"
            size="small"
            value={search}
            onChange={handleChangeSearch}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  {allProductsStatus === "loading" ? (
                    <CircularProgress sx={{ color: "#7E54F1" }} size={21} />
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
              "& .MuiOutlinedInput-root": {
                borderRadius: "5px",
              },
              "& .MuiSvgIcon-root": {
                color: "#774bf0",
              },
            }}
          />
        </div>
        <Badge
          badgeContent={totalFilter}
          sx={{
            color: "white",
            "& .MuiBadge-badge": {
              backgroundColor: "#F04438",
              fontFamily: "Poppins",
            },
          }}
        >
          <FilterButton
            onClick={handleOpenModal}
            variant="outlined"
            startIcon={<FilterIcon />}
          >
            Filter
          </FilterButton>
        </Badge>
        <FilterButton
          onClick={handleOpenSort}
          variant="outlined"
          startIcon={<SortIcon />}
        >
          Sort
        </FilterButton>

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
          {sortItem.map((item, index) => (
            <div key={index}>
              <MenuItem
                className={classes.sortItem}
                style={{ fontWeight: sortValue === item.query ? "700" : "300" }}
                onClick={() => handleSelectSort(item.query)}
              >
                <p>{item.label}</p>
              </MenuItem>
              {index < sortItem.length - 1 && <Divider />}
            </div>
          ))}
        </Menu>
      </Grid>
      <Grid container className={classes.containerTable}>
        <table style={{ width: "100%" }} className={classes.tableHeader}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>
                <Checkbox
                  checked={checkAll}
                  onChange={handleCheckAll}
                  sx={{
                    "&.Mui-checked": {
                      color: "#7E54F1",
                    },
                  }}
                />
              </th>
              <th style={{ width: "31%" }}>Product Title</th>
              <th style={{ width: "15%" }}>Category Level</th>
              <th style={{ width: "7%" }}>Product Status</th>
              <th style={{ width: "10%" }}>Stock</th>
              <th style={{ width: "15%" }}>Price</th>
              <th style={{ width: "7%" }}>Discount Price</th>
              <th style={{ width: "10%" }}>Action</th>
            </tr>
          </thead>
        </table>
        {allProductsStatus === "loading" ? (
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
          <Grid item sm={12}>
            {allProductsData.length ? (
              <>
                {allProductsData?.map((item, index) => (
                  <ProductItem
                    key={index}
                    item={item}
                    index={index}
                    handleCheckProduct={handleCheckProduct}
                    handleSeeProduct={handleSeeProduct}
                    handleShowProductSettings={handleShowProductSettings}
                  />
                ))}

                <div className={classes.pagination}>
                  <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={allProductsTotalResults}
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
              <Box className={classes.noContent}>
                <div>
                  <NoProduct />
                </div>
                <p>Product Not Found</p>
              </Box>
            )}
          </Grid>
        )}
      </Grid>
      <ModalFilterProducts
        open={openModal}
        handleClose={handleCloseModal}
        selectedStock={selectedStock}
        handleSelectStock={handleSelectStock}
        setSelectedStock={setSelectedStock}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        minPrice={minPrice}
        setMinPrice={setMinPrice}
        maxPrice={maxPrice}
        setMaxPrice={setMaxPrice}
        getProducts={getProducts}
        setTotalFilter={setTotalFilter}
        setPage={setPage}
      />
      <ModalProductSettings
        open={openModalSettings}
        handleClose={handleCloseModalSettings}
        product={productItem}
      />
    </Grid>
  );
}

export default ProductsContainer;
