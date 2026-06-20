import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Divider, Grid, Menu, MenuItem } from "@mui/material";

import FooterElement from "./FooterElement";

import { currencyFormatter } from "../../../../helper/currencyFormatter";

import classes from "./CardFooterSplitOrder.module.scss";

const CardFooterSplitOrder = ({
  id,
  status,
  processingStatus,
  processingState,
  subStatus,
  subOrders,
  priceSummary,
  cardSplitOrderData,
}) => {
  const {
    customerAddress,
    deliveryService,
    grandTotal,
    deliveryFee,
    isShopFleet,
    anchorPrice,
    openPrice,
    handleOpenPrice,
    handleClosePrice,
    anchorEl,
    open,
    handleClickDropdown,
    handleCloseDropdown,
    getDropdownMenu,
    handleProceed,
    isDownloadingLabel,
  } = cardSplitOrderData;

  const baseStatus = status === "PROCESSING" ? processingStatus : status;
  const isBundleOrder = subOrders?.length === 1;

  return (
    <div className={classes.cardFooterSplit}>
      <Grid container>
        <Grid item md={2.5} xs={2.5}>
          <div className={classes.containerInfo}>
            <p className={classes.infoTitle}>Delivery Address</p>
            <p className={classes.infoText}>{customerAddress}</p>
          </div>
        </Grid>
        <Grid item md={1.5} xs={1.5}>
          <div className={classes.containerInfo}>
            <p className={classes.infoTitle}>Delivery Services</p>
            <p className={classes.infoText}>{deliveryService}</p>
          </div>
        </Grid>
        {isBundleOrder && (
          <Grid item md={2} xs={2}>
            <div className={classes.containerInfo}>
              <p className={classes.infoTitle}>Tracking Code</p>
              <p className={classes.infoText}>
                {subOrders[0]?.delivery_order?.tracking_number}
              </p>
            </div>
          </Grid>
        )}
        <Grid item md={2} xs={2}>
          <div className={classes.containerInfo}>
            <p className={classes.infoTitle}>Grand Total</p>
            <p className={classes.totalPrice}>
              {grandTotal}{" "}
              <ExpandMoreIcon
                onClick={handleOpenPrice}
                sx={{ fontSize: "20px", cursor: "pointer" }}
              />
              <Menu
                anchorEl={anchorPrice}
                open={openPrice}
                onClose={handleClosePrice}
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
                <MenuItem disableRipple divider>
                  <p style={{ fontWeight: "700" }}>Total Details</p>
                </MenuItem>
                <MenuItem disableRipple divider>
                  <div className="totalPriceMenu">
                    <p style={{ fontWeight: "600" }}>Product Total</p>
                    <p>
                      {currencyFormatter({
                        value: priceSummary?.total_item_base_price,
                      })}
                    </p>
                  </div>
                </MenuItem>
                <MenuItem disableRipple divider>
                  <div className="totalPriceMenu">
                    <p style={{ fontWeight: "600" }}>Discount</p>
                    <p>
                      {currencyFormatter({
                        value: priceSummary?.total_discount_price,
                        isNegative: true,
                      })}
                    </p>
                  </div>
                </MenuItem>
                <MenuItem disableRipple>
                  <div className="totalPriceMenu">
                    <p style={{ fontWeight: "600" }}>Shipping Cost</p>
                    <p>{deliveryFee}</p>
                  </div>
                </MenuItem>
              </Menu>
            </p>
          </div>
        </Grid>
        <Grid item xs={isBundleOrder ? 4 : 6}>
          <div className={classes.footerSplit}>
            <FooterElement
              status={status}
              processingStatus={processingStatus}
              PROCESSING_STATE={processingState}
              subStatus={subStatus}
              action={() =>
                handleProceed({
                  status,
                  processingStatus: processingStatus,
                  id,
                  isShopFleet,
                })
              }
              openDropdown={(e) => handleClickDropdown(e)}
              isUsingShopFleet={isShopFleet}
              isDownloadingLabel={isDownloadingLabel}
            />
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
              sx={{
                zIndex: 1500,
              }}
              open={open}
              onClose={handleCloseDropdown}
              PaperProps={{
                sx: {
                  mt: 0.5,
                  borderRadius: 2,
                  "& .MuiMenu-list": {
                    width: "fit-content",
                    color: "#7A7A7A",
                  },
                  "& .MuiMenuItem-root ": {
                    fontSize: "14px",
                    fontFamily: '"Poppins"',
                    fontWeight: "600",
                  },
                },
              }}
            >
              {getDropdownMenu(baseStatus, subOrders.length > 1)?.map(
                (item, index) => (
                  <div key={index}>
                    <MenuItem dense onClick={item.action}>
                      {item.icon && item.icon}&nbsp;{item.label}
                    </MenuItem>
                    {index <
                      getDropdownMenu(baseStatus, subOrders.length > 1)
                        ?.length -
                        1 && <Divider />}
                  </div>
                )
              )}
            </Menu>
          </div>
        </Grid>
      </Grid>
    </div>
  );
};

export default CardFooterSplitOrder;
