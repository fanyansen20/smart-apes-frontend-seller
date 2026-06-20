// React
import { useState, useEffect } from "react";
import { axiosInstance } from "../../../../config/api";

// MUI
import { Button, Menu, MenuItem } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

// Styles
import classes from "./TopProductCard.module.scss";

// Constant
const SORT_ITEM = [
  { label: "Total Revenue", query: "revenue" },
  { label: "Total Viewed", query: "viewed" },
  { label: "Total Sales Quantity", query: "sales" },
];

const TopProductCard = () => {
  const [productData, setProductData] = useState([]);
  const [seeMore, setSeeMore] = useState(false);

  // Get data
  const getProducts = async () => {
    try {
      const res = await axiosInstance.get(`/products?page=1&limit=10`);

      const products = res.data.results.map((item) => {
        return {
          image: item.cover_image_url,
          title: item.title,
          totalViewed: item?.stats?.total_views ?? "-",
          totalSales: item?.stats?.total_sales_quantity ?? "-",
          totalRevenue: item?.stats?.total_sales ?? "-",
        };
      });

      setProductData(products);
    } catch (error) {
      console.error(error);
    }
  };

  // Sort dropdown state
  const [sort, setSort] = useState({
    label: "Total Revenue",
    query: "revenue",
  });
  const [anchorSort, setAnchorSort] = useState(null);
  const openSort = Boolean(anchorSort);
  const handleOpenSort = (event) => {
    setAnchorSort(event.currentTarget);
  };
  const handleCloseSort = () => {
    setAnchorSort(null);
  };
  const handleChangeSort = (item) => {
    setSort(item);
    handleCloseSort();
  };

  // Handle expand product
  const handleExpandProduct = () => {
    setSeeMore((current) => !current);
  };

  // On mount
  useEffect(() => {
    getProducts();
  }, []); //eslint-disable-line

  return (
    <div className={classes.container}>
      <section className={classes.header}>
        <div>
          <h3>Top 10 Products</h3>
          <h5>This section will shown your Top 10 Products</h5>
        </div>
        <div>
          <Button
            onClick={handleOpenSort}
            size="small"
            endIcon={<ExpandMoreIcon />}
          >
            Sort By: {sort.label}
          </Button>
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
            MenuListProps={{ sx: { py: 0 } }}
          >
            {SORT_ITEM.map((item, index) => (
              <MenuItem
                onClick={() => handleChangeSort(item)}
                key={index}
                divider={index !== SORT_ITEM.length - 1}
              >
                <p className={classes.menuItem}>Sort By: {item.label}</p>
              </MenuItem>
            ))}
          </Menu>
        </div>
      </section>
      <section>
        <table className={classes.table}>
          <thead>
            <tr>
              <th style={{ width: "5%" }}>No.</th>
              <th style={{ width: "50%" }}>Product Name</th>
              <th style={{ width: "15%" }}>Total Viewed</th>
              <th style={{ width: "15%" }}>Total Sales Quantity</th>
              <th style={{ width: "15%" }}>Total Revenue</th>
            </tr>
          </thead>
          <tbody>
            {productData.length > 0 ? (
              productData.map((item, index) => (
                <tr
                  key={index}
                  style={{
                    display:
                      index > 4 ? (seeMore ? undefined : "none") : undefined,
                  }}
                >
                  <td style={{ textAlign: "center" }}>{index + 1}</td>
                  <td>
                    <div className={classes.containerProduct}>
                      <img
                        className={classes.productImg}
                        src={item.image}
                        alt="product item"
                      />
                      <p>{item.title}</p>
                    </div>
                  </td>
                  <td style={{ textAlign: "center" }}>{item.totalViewed}</td>
                  <td style={{ textAlign: "center" }}>{item.totalSales}</td>
                  <td style={{ textAlign: "center" }}>S${item.totalRevenue}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  style={{ textAlign: "center", fontStyle: "italic" }}
                >
                  No Products yet
                </td>
              </tr>
            )}
            {productData.length > 5 && (
              <tr>
                <td colSpan={5}>
                  <div
                    onClick={handleExpandProduct}
                    className={classes.seeMore}
                  >
                    {seeMore ? (
                      <>
                        <p>See Less Products</p>
                        <ExpandLessIcon />
                      </>
                    ) : (
                      <>
                        <p>See More Products</p>
                        <ExpandMoreIcon />
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default TopProductCard;
