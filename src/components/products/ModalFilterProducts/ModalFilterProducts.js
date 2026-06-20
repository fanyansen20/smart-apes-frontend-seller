//React
import { useState, useEffect } from "react";
import { axiosInstance } from "../../../config/api";

//MUI
import {
  Chip,
  Modal,
  Fade,
  Box,
  Grid,
  Backdrop,
  Button,
  CircularProgress,
  RadioGroup,
  Radio,
  FormControlLabel,
  IconButton,
  Collapse,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

//Styles
import classes from "./ModalFilterProducts.module.scss";

//Components
import SelectSearch from "../../SelectSearch/SelectSearch";
import InputTextField from "../../../pages/Auth/Settings/components/Form/InputTextField/InputTextField";
import DropdownButton from "../../buttons/DropdownButton/DropdownButton";
import CategoriesCascade from "./CategoriesCascade/CategoriesCascade";

// Helper
import { object, string } from "yup";

// Constants
const STOCKS = [
  { label: "Sufficient Stocks (11+)", query: "total_stock[gte]=11" },
  {
    label: "Nearly Out of Stocks (1-10)",
    query: "total_stock[gte]=1&total_stock[lte]=10",
  },
  { label: "Out of Stocks (0)", query: "total_stock=0" },
];

const STATUS = [
  { label: "Active", query: "ACTIVE" },
  { label: "Inactive", query: "INACTIVE" },
];

const initialCategories = {
  firstCat: "",
  secondCat: "",
  thirdCat: "",
};

const ModalFilterProducts = ({
  open,
  handleClose,
  selectedStock,
  handleSelectStock,
  setSelectedStock,
  selectedCategory,
  setSelectedCategory,
  selectedStatus,
  setSelectedStatus,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
  getProducts,
  setTotalFilter,
  setPage,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [errors, setErrors] = useState({
    minPrice: "",
    maxPrice: "",
  });

  // Manage category dropdown state
  const [category, setCategory] = useState(initialCategories);
  const [categoryString, setCategoryString] = useState([]);
  const [anchorCategory, setAnchorCategory] = useState(null);
  const openCategory = Boolean(anchorCategory);
  const handleOpenCategory = (event) => {
    setAnchorCategory(event.currentTarget);
  };
  const handleCloseCategory = () => {
    setAnchorCategory(null);
  };
  const handleSelectCategory = (checked, level, categoryId) => {
    if (checked) {
      setCategory((prev) => ({
        ...prev,
        [level]: categoryId,
      }));
    } else {
      setCategory((prev) => ({
        ...prev,
        [level]: "",
      }));
    }
  };
  const handleClearCategory = () => {
    setCategory(initialCategories);
  };

  // Onload
  useEffect(() => {
    getProductCategories();
  }, []);

  const getProductCategories = async () => {
    try {
      const res = await axiosInstance.get("/categories?pretty=true");
      const firstCategory = res.data.map((item) => {
        return {
          ...item,
          label: item.name,
        };
      });
      setCategoryOptions(firstCategory);
    } catch (error) {
      console.error(error.message);
    }
  };

  // Yup schema
  let validationSchema = object({
    minPrice: string()
      .nullable()
      .test(
        "higher-than-zero",
        "Please insert valid number (>=0)",
        function (value) {
          if (value) {
            return parseInt(value) > 0;
          } else {
            return true;
          }
        }
      ),
    maxPrice: string("Please insert valid number")
      .nullable()
      .test(
        "higher-than-zero",
        "Please insert valid number (>0)",
        function (value) {
          if (value) {
            return parseInt(value) > 0;
          } else {
            return true;
          }
        }
      )
      .test(
        "higher-than-min-price",
        "Max price should be higher than min price",
        function (value) {
          if (value) {
            if (this.parent.minPrice) {
              return parseInt(this.parent.minPrice) < parseInt(value);
            } else {
              return true;
            }
          } else {
            return true;
          }
        }
      ),
  });

  const handleClearFilter = () => {
    setSelectedCategory("");
    setSelectedStatus("");
    setMinPrice(null);
    setMaxPrice(null);
    setSelectedStock("");
    handleClearCategory();
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      setErrors({});

      // Validate input
      await validationSchema
        .validate({ minPrice, maxPrice }, { abortEarly: false })
        .catch(function (e) {
          let _errors = {};

          for (let i = 0; i < e.inner.length; i++) {
            _errors[e.inner[i].path] = e.inner[i].message;
          }

          setErrors(_errors);
          throw new Error(e);
        });

      // Filter Products count
      const categories = [
        { label: selectedCategory },
        { label: selectedStatus },
        { label: { minPrice, maxPrice } },
        { label: selectedStock },
      ];
      let count = 0;
      categories.forEach((element) => {
        if (element.label) count += 1;
      });

      if (!categories[2].label.minPrice && !categories[2].label.maxPrice) {
        count -= 1;
      }

      setTotalFilter(count);
      setPage(0);
      await getProducts();
      handleClose();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={open}
      onClose={handleClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={open}>
        <Box>
          <Grid container>
            <Grid
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
              item
              md={12}
              xs={12}
            >
              <p className={classes.modalTitle}>Filter Products</p>
              <IconButton onClick={handleClose} aria-label="delete">
                <CloseIcon />
              </IconButton>
            </Grid>
            <Grid item md={12} xs={12}>
              <Grid container spacing={2} className={classes.content}>
                <Grid className={classes.categories} item md={7} xs={7}>
                  <h5>Category Level</h5>
                  <DropdownButton
                    className={classes.dropdown}
                    fullWidth
                    disableRipple
                    isOpen={openCategory}
                    onClick={handleOpenCategory}
                  >
                    {categoryString.length > 0
                      ? categoryString.join(" > ")
                      : "Select the Category Level "}
                  </DropdownButton>
                  <Collapse in={openCategory} timeout="auto">
                    <CategoriesCascade
                      categoryOptions={categoryOptions}
                      category={category}
                      handleSelectCategory={handleSelectCategory}
                      handleCloseCategory={handleCloseCategory}
                      setCategoryString={setCategoryString}
                      setSelectedCategory={setSelectedCategory}
                    />
                  </Collapse>
                  {!openCategory && categoryString.length > 0 && (
                    <Chip
                      className={classes.categoryChip}
                      label={categoryString[categoryString.length - 1]}
                      onDelete={handleClearCategory}
                    />
                  )}
                </Grid>
                <Grid item md={5} xs={5}>
                  <h5>Price Range</h5>
                  <InputTextField
                    value={minPrice || ""}
                    handleChange={(e) => setMinPrice(e.target.value)}
                    error={false}
                    placeholder="Input Min. Range"
                    fullWidth
                    type="number"
                    startContent="S$"
                    helperText={Boolean(errors?.minPrice)}
                  />
                  <div style={{ height: "1em" }}></div>
                  <InputTextField
                    value={maxPrice || ""}
                    handleChange={(e) => setMaxPrice(e.target.value)}
                    error={false}
                    placeholder="Input Max. Range"
                    fullWidth
                    type="number"
                    startContent="S$"
                    helperText={Boolean(errors?.maxPrice)}
                  />
                </Grid>
                <Grid item md={7} xs={7}>
                  <h5>Product Status</h5>
                  <SelectSearch
                    options={STATUS}
                    selected={selectedStatus}
                    setSelected={setSelectedStatus}
                    placeholder="Select product status"
                  />
                </Grid>
                <Grid item md={5} xs={5}>
                  <h5>Stocks</h5>
                  <RadioGroup
                    aria-labelledby="demo-radio-buttons-group-label"
                    name="radio-buttons-group"
                    value={selectedStock}
                    onChange={handleSelectStock}
                  >
                    {STOCKS.map((item, index) => (
                      <FormControlLabel
                        key={index}
                        className={classes.labelCustom}
                        value={item.query}
                        control={
                          <Radio
                            sx={{
                              "&.Mui-checked": {
                                color: "#7E54F1",
                              },
                            }}
                          />
                        }
                        label={item.label}
                      />
                    ))}
                  </RadioGroup>
                </Grid>
              </Grid>
            </Grid>
            <Grid item md={12} xs={12}>
              <div className={classes.btnGroup}>
                <Button
                  onClick={handleClearFilter}
                  className={classes.btnCancel}
                >
                  Clear Filter
                </Button>
                <Button
                  onClick={handleSubmit}
                  className={classes.btnSubmit}
                  startIcon={
                    isLoading && (
                      <CircularProgress color="inherit" size="1rem" />
                    )
                  }
                >
                  Save Changes
                </Button>
              </div>
            </Grid>
          </Grid>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalFilterProducts;
