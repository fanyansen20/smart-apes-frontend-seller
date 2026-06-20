// MUI & Styles
import { Modal, Box, Fade, Backdrop, IconButton, Tooltip } from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import CloseIcon from "@mui/icons-material/Close";
import classes from "./ModalIncomeDetails.module.scss";

// Components
import NinjavanLogo from "../../../../../assets/images/ninja-van-logo.svg";

import { INCOME_ITEMS } from "../../constant/incomeItems";

const PriceDetail = ({ title, tooltipText, fontSize = "h5" }) => {
  const Heading = fontSize;
  return (
    <div className={classes.priceDetailTitle}>
      <Heading>{title}</Heading>
      <Tooltip title={tooltipText} placement="right" arrow>
        <ErrorOutlineIcon fontSize="20" />
      </Tooltip>
    </div>
  );
};

const ModalIncomeDetails = ({
  openModal,
  handleCloseModal,
  transactionDetails,
}) => {
  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModal}
      onClose={handleCloseModal}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModal}>
        <Box>
          <section className={classes.header}>
            <p className={classes.modalTitle}>
              Income Details No. {transactionDetails?.refNumber}
            </p>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section className={classes.content}>
            <div className={classes.priceItem}>
              <h3>Order Detail</h3>
              <div className={classes.priceDetail}>
                <PriceDetail
                  title={INCOME_ITEMS.TOTAL_ORDER.title}
                  tooltipText={INCOME_ITEMS.TOTAL_ORDER.note}
                />
                <h3>{transactionDetails?.orderPrice}</h3>
              </div>
              <div className={classes.priceDetail}>
                <PriceDetail
                  title={INCOME_ITEMS.PRODUCT_PRICE.title}
                  tooltipText={INCOME_ITEMS.PRODUCT_PRICE.note}
                />
                <h3>{transactionDetails?.productPrice}</h3>
              </div>
              <div className={classes.priceDetail}>
                <PriceDetail
                  title={INCOME_ITEMS.PRODUCT_DISCOUNT.title}
                  tooltipText={INCOME_ITEMS.PRODUCT_DISCOUNT.note}
                />
                <h3>{transactionDetails?.discountPrice}</h3>
              </div>
            </div>
            <hr />
            <div className={classes.priceItem}>
              <h3>Shipping</h3>
              <div className={classes.priceDetail}>
                <PriceDetail
                  title={INCOME_ITEMS.SHIPPING_FEE_SELLER.title}
                  tooltipText={INCOME_ITEMS.SHIPPING_FEE_SELLER.note}
                />
                <h3>
                  {transactionDetails?.deliveryService === "Shop Fleet"
                    ? "-"
                    : transactionDetails?.shippingFee}
                </h3>
              </div>
              <div className={classes.priceDetail}>
                <h5>Shipping Fee Paid by Buyer</h5>
                <h3>
                  {transactionDetails?.deliveryService === "Shop Fleet"
                    ? transactionDetails?.shippingFee
                    : "-"}
                </h3>
              </div>
              <div className={classes.priceDetail}>
                <h5>Delivery Service</h5>
                {transactionDetails?.deliveryService === "Shop Fleet" ? (
                  <h3>Seller&apos;s Fleet</h3>
                ) : (
                  <img src={NinjavanLogo} alt="delivery service" />
                )}
              </div>
            </div>
            <hr />
            <div className={classes.priceItem}>
              <h3>Fees & Charges</h3>
              <div className={classes.priceDetail}>
                <PriceDetail
                  title={INCOME_ITEMS.SELLER_FEE.title}
                  tooltipText={INCOME_ITEMS.SELLER_FEE.note}
                />
                <h3>{transactionDetails?.sellerFee}</h3>
              </div>
              <div className={classes.priceDetail}>
                <h5>Service Fee (incl. GST)</h5>
                <h3>-</h3>
              </div>
              <div className={classes.priceDetail}>
                <h5>Other adjustment</h5>
                <h3>-</h3>
              </div>
            </div>
            <hr />
            <div className={classes.priceItem}>
              <div className={classes.priceDetail}>
                <PriceDetail
                  title={INCOME_ITEMS.FINAL_INCOME.title}
                  tooltipText={INCOME_ITEMS.FINAL_INCOME.note}
                  fontSize="h3"
                />
                <h3>{transactionDetails?.totalIncome}</h3>
              </div>
            </div>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalIncomeDetails;
