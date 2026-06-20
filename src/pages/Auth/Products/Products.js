//React
import { useSnackbar } from "notistack";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { resetStatus as resetStatusAddProducts } from "../../../store/addProducts/addProductsSlice";
import { fetchProductsByShopId } from "../../../store/getProductsByShopId/getProductsByShopIdSlice";

//Material UI
import AddIcon from "@mui/icons-material/Add";
import ClearIcon from "@mui/icons-material/Clear";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Button, Divider, Grid, Menu, MenuItem } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import { styled } from "@mui/material/styles";

//Component
import ModalStockAlertStore from "../../../components/products/ModalStockAlert/ModalStockAlertStore";
import ProductsContainer from "../../../components/products/ProductsContainer/ProductsContainer";

//CSS
import classes from "./Products.module.scss";

// Custom Button
const AddProductsBtn = styled(Button)({
  fontFamily: ['"Poppins"', "Roboto"].join(","),
  fontWeight: "700",
  backgroundColor: "#7E54F1",
  textTransform: "none",
  borderRadius: "5px",
  "&:hover": {
    backgroundColor: "#7E54F1",
  },
});

const MassUploadBtn = styled(Button)({
  fontFamily: ['"Poppins"', "Roboto"].join(","),
  fontWeight: "700",
  color: "#7E54F1",
  borderColor: "#7E54F1",
  textTransform: "none",
  borderRadius: "5px",
  "&:hover": {
    borderColor: "#7E54F1",
  },
});

const Products = () => {
  const dispatch = useDispatch();
  const [dropdownContent, setDropdownContent] = useState([]);
  const navigate = useNavigate();
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const { status: statusAddProducts } = useSelector(
    (state) => state.addProducts
  );
  const { id: shop_id } = useSelector(
    (state) => state?.auth?.authData?.shop || {}
  );

  // State for dropdown
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClickDropdown = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseDropdown = (url) => {
    if (url) {
      navigate(url);
    } else {
      setAnchorEl(null);
    }
  };

  // State for dropdown mass action
  const [anchorMass, setAnchorMass] = useState(null);
  const openMass = Boolean(anchorMass);
  const handleClickDropdownMass = (event) => {
    setAnchorMass(event.currentTarget);
  };
  const handleCloseDropdownMass = () => {
    setAnchorMass(null);
  };

  // Modal product settings
  const [openModalStockAlertStore, setOpenModalStockAlertStore] =
    useState(false);
  const handleOpenModalStockAlertStore = () =>
    setOpenModalStockAlertStore(true);
  const handleCloseModalStockAlertStore = () =>
    setOpenModalStockAlertStore(false);

  // Set Product Type
  const setProductType = () => {
    const type = [
      {
        label: "Physical Products",
        slug: "physical_product",
        url: "add/physical",
      },
      // {
      //   label: "Digital Products",
      //   slug: "digital_product",
      //   url: "add/digital",
      // },
      // {
      //   label: "Tuition Services",
      //   slug: "tuition",
      //   url: "add/tuition",
      // },
      // {
      //   label: "Online Course",
      //   slug: "course",
      //   url: "add/course",
      // },
    ];
    const typeData = JSON.parse(localStorage?.shopData);

    const typeArray = [];
    type.forEach((item) => {
      if (typeData[`is_selling_${item.slug}`] === true) {
        typeArray.push({ label: item.label, url: item.url });
      }
    });

    setDropdownContent(typeArray);
  };

  useEffect(() => {
    setProductType();
  }, []);

  const action = useCallback(
    (snackbarId) => (
      <>
        <IconButton
          sx={{ color: "white", textTransform: "none" }}
          size="small"
          onClick={() => {
            closeSnackbar(snackbarId);
          }}
        >
          <ClearIcon />
        </IconButton>
      </>
    ),
    [closeSnackbar]
  );

  useEffect(() => {
    if (statusAddProducts === "succeeded") {
      enqueueSnackbar("Success Add New Products", {
        action,
        autoHideDuration: 2000,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      dispatch(resetStatusAddProducts());
    }
  }, [statusAddProducts, action, enqueueSnackbar, dispatch]);

  // Refetch products
  const getProducts = async () => {
    dispatch(
      fetchProductsByShopId({
        shop_id,
        page: 1,
        limit: 10,
      })
    );
  };

  return (
    <div className={classes.container}>
      <Grid container className={classes.content}>
        <Grid item xs={12} md={7}>
          <p className={classes.title}>List of Your Products</p>
        </Grid>
        <Grid className={classes.btnGroup} item xs={12} md={5}>
          <MassUploadBtn
            variant="outlined"
            startIcon={<AddIcon />}
            endIcon={<ExpandMoreIcon />}
            onClick={handleClickDropdownMass}
          >
            Mass Action
          </MassUploadBtn>
          <Menu
            anchorEl={anchorMass}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            open={openMass}
            onClose={() => handleCloseDropdownMass(null)}
            PaperProps={{
              sx: {
                mt: 1,
                borderRadius: 3,
                "& .MuiMenu-list": {
                  width: "14em",
                  color: "#7A7A7A",
                },
                "& .MuiMenuItem-root ": {
                  fontFamily: '"Poppins"',
                  fontWeight: "600",
                  textDecoration: "none",
                },
                "& a": {
                  color: "#7A7A7A",
                },
              },
            }}
          >
            <Link to="/products/mass-upload">
              <MenuItem>Mass Upload Products</MenuItem>
            </Link>
            <Divider sx={{ my: 0.5 }} />
            <MenuItem
              onClick={() => {
                handleOpenModalStockAlertStore();
                handleCloseDropdownMass(null);
              }}
            >
              Store Stock Alert
            </MenuItem>
          </Menu>
          <AddProductsBtn
            variant="contained"
            startIcon={<AddIcon />}
            endIcon={<ExpandMoreIcon />}
            onClick={handleClickDropdown}
          >
            <p>Add Products</p>
          </AddProductsBtn>
          <Menu
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            open={open}
            onClose={() => handleCloseDropdown(null)}
            PaperProps={{
              sx: {
                mt: 1,
                borderRadius: 3,
                "& .MuiMenu-list": {
                  width: "12em",
                  color: "#7A7A7A",
                },
                "& .MuiMenuItem-root ": {
                  fontFamily: '"Poppins"',
                  fontWeight: "600",
                },
              },
            }}
          >
            {dropdownContent.map((item, index) => (
              <div key={index}>
                <MenuItem onClick={() => handleCloseDropdown(item.url)}>
                  {item.label}
                </MenuItem>
                {index < dropdownContent.length - 1 && (
                  <Divider sx={{ my: 0.5 }} />
                )}
              </div>
            ))}
          </Menu>
        </Grid>
        <ProductsContainer />
      </Grid>
      <ModalStockAlertStore
        open={openModalStockAlertStore}
        handleClose={handleCloseModalStockAlertStore}
        getProducts={getProducts}
      />
    </div>
  );
};

export default Products;
