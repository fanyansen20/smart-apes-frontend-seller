// React
import moment from "moment";
import useModal from "../../../../hooks/useModal";

// MUI
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Divider, Grid, Menu, MenuItem } from "@mui/material";

// Components
import BlueCheckBox from "../../../checkbox/BlueCheckBox/BlueCheckBox";
import FooterElement from "../../OrderItem/components/FooterElement";
import ResponseElement from "../../OrderItem/components/ResponseElement";
import OrderWarning from "../../OrderWarning/OrderWarning";
import ModalBundleDetails from "./ModalBundleDetails";

// Assets
import BundleIcon from "../../../../assets/icons/bundle-icon.svg";
import ProfileIcon from "../../../../assets/icons/profile.svg";
import TimeIcon from "../../../../assets/icons/time-circle.svg";

// Styles
import classes from "../OrderItemBundle.module.scss";

const OrderItemBundleSingle = ({ bundleData, orderItemBundleProps }) => {
  const {
    id,
    isCheckboxAvailable,
    isSlaBreach,
    isSlaToBreach,
    bulkOrderIds,
    handleCheckOrderItem,
    handleOpenModalRespond,
    handleProceed,
    status,
    sub_status,
    processing,
    status_history,
    PROCESSING_STATE,
    responseDeadline,
    getProceedDeadline,
    orderState,
    orderDetail,
    customer,
    delivery,
    delivery_info,
    deliveryFee,
    totalPriceAmount,
    totalPriceItem,
    openPrice,
    anchorPrice,
    handleOpenPrice,
    handleClosePrice,
    handleClickDropdown,
    open,
    anchorEl,
    handleCloseDropdown,
    cancellation,
    subOrders,
    isDownloadingLabel,
    getDropdownMenu,
    baseStatus,
    isSplittedOrder,
  } = orderItemBundleProps;

  const [openBundleDetails, handleOpenBundleDetails, handleCloseBundleDetails] =
    useModal();

  return (
    <div className={classes.container}>
      <div className={classes.notch}></div>
      <div className={classes.cardHeader}>
        <div className={classes.cardHeaderLeft}>
          {isCheckboxAvailable && (
            <BlueCheckBox
              checked={bulkOrderIds?.includes(id)}
              onChange={(e) => handleCheckOrderItem(e, id)}
            />
          )}
          <p style={{ alignItems: "baseline" }}>
            <span
              className={`${classes.orderState} ${
                classes[`orderState__${status}`]
              } `}
            >
              {orderState}
            </span>
            <span className={classes.text}>-</span>
            <span className={classes.orderNo}>{orderDetail.no}</span>
          </p>
          <p>
            <img src={ProfileIcon} alt="profile" />
            <span className={classes.text}>{customer.name}</span>
          </p>
          <p>
            <img src={TimeIcon} alt="time" />
            <span className={classes.text}>
              {moment(orderDetail.date).format("D MMMM YYYY. HH:mm")}
            </span>
          </p>
        </div>
        <div className={classes.cardHeaderRight}>
          <ResponseElement
            status={status}
            subStatus={sub_status}
            data={responseDeadline}
            cancellation={cancellation}
            respondCancelAction={handleOpenModalRespond}
          />
        </div>
      </div>
      <div className={classes.cardContent}>
        {isSlaToBreach() && (
          <OrderWarning
            content={
              <p>{`SLA is about to Breach, please proceed the order before ${getProceedDeadline()}`}</p>
            }
            type="error"
            length={6}
          />
        )}
        {isSlaBreach() && (
          <OrderWarning
            content={
              <p>{`SLA breached, your order has been cancelled by system on ${moment(
                status_history?.[status_history?.length - 1]?.created_at
              ).format("D MMMM YYYY")}`}</p>
            }
            type="error"
            length={6}
          />
        )}
        <Grid container>
          <Grid item md={4}>
            <div className={classes.productContainer}>
              <div className={classes.bundleName}>
                <img src={BundleIcon} alt="bundle" />
                <p className={classes.productName}>{bundleData?.[0]?.name}</p>
              </div>
              <div className={classes.productInfo}>
                <img
                  className={classes.productImage}
                  src={
                    subOrders[0]?.delivery_order?.items[0]?.productData
                      ?.image_url
                  }
                  alt="Product"
                />
                <div>
                  <p className={classes.productName}>
                    {subOrders[0]?.delivery_order?.items[0]?.productData?.title}
                  </p>
                  <div className={classes.priceContainer}>
                    <p className={classes.productPrice}>
                      {subOrders[0]?.delivery_order?.items[0]?.productData?.qty}{" "}
                      &times;{" "}
                      {
                        subOrders[0]?.delivery_order?.items[0]?.productData
                          ?.product?.final_price_string
                      }
                    </p>
                  </div>
                  <p
                    className={classes.actionViewOther}
                    onClick={handleOpenBundleDetails}
                  >
                    See {bundleData?.[0]?.items?.length - 1} more products
                  </p>
                </div>
              </div>
            </div>
          </Grid>
          <Grid item md={2}>
            <div className={`${classes.containerInfo} ${classes.leftBorder}`}>
              <p className={classes.infoTitle}>Delivery Address</p>
              <p className={classes.infoText}>{customer.address}</p>
            </div>
          </Grid>
          <Grid item md={1.6}>
            <div className={classes.containerInfo}>
              <p className={classes.infoTitle}>Delivery Services</p>
              <p className={classes.infoText}>
                {delivery} <br />
                (Delivery Fee {deliveryFee})
              </p>
            </div>
          </Grid>
          <Grid item md={2.4}>
            <div className={classes.containerInfo_tracking}>
              <p className={classes.infoTitle}>Tracking Code</p>
              <p className={classes.infoText}>
                {subOrders[0]?.delivery_order?.tracking_number}
              </p>
            </div>
          </Grid>
          <Grid item md={2}>
            <div className={classes.containerInfo}>
              <p className={classes.infoTitle}>Grand Total</p>
              <p className={classes.totalPrice}>
                {totalPriceAmount}{" "}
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
                  <MenuItem
                    disableRipple
                    divider
                    className={classes.totalPriceMenu}
                  >
                    <p style={{ fontWeight: "600" }}>Product Total</p>
                    <p>{totalPriceItem}</p>
                  </MenuItem>
                  <MenuItem disableRipple className={classes.totalPriceMenu}>
                    <p style={{ fontWeight: "600" }}>Shipping Cost</p>
                    <p>{deliveryFee}</p>
                  </MenuItem>
                </Menu>
              </p>
            </div>
          </Grid>
        </Grid>
      </div>
      <div className={classes.cardFooter}>
        <FooterElement
          status={status}
          processingStatus={processing?.processing_status}
          PROCESSING_STATE={PROCESSING_STATE}
          subStatus={sub_status}
          action={() =>
            handleProceed({
              status,
              processingStatus: processing?.processing_status,
              id,
              isShopFleet: delivery_info?.is_using_shop_fleet,
            })
          }
          openDropdown={(e) => handleClickDropdown(e)}
          isUsingShopFleet={delivery_info?.is_using_shop_fleet}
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
          {getDropdownMenu(baseStatus, isSplittedOrder)?.map((item, index) => (
            <div key={index}>
              <MenuItem onClick={item.action}>
                {item.icon && item.icon}&nbsp;{item.label}
              </MenuItem>
              {index <
                getDropdownMenu(baseStatus, isSplittedOrder)?.length - 1 && (
                <Divider />
              )}
            </div>
          ))}
        </Menu>
      </div>
      <ModalBundleDetails
        openModal={openBundleDetails}
        handleCloseModal={handleCloseBundleDetails}
        bundleData={bundleData?.[0]}
      />
    </div>
  );
};

export default OrderItemBundleSingle;
