// MUI & Styles
import { Modal, Box, Fade, Backdrop, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import classes from "./ModalPickupDetails.module.scss";

// Components
import NinjavanLogo from "../../../../../assets/images/ninja-van-logo.svg";

// Helper
import { dateFormatter } from "../../../../../helper/dateFormatter";

const ModalPickupDetails = ({ openModal, handleCloseModal, pickupSummary }) => {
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
            <p className={classes.modalTitle}>Pickup Delivery Details</p>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section className={classes.content}>
            <div className={classes.alert}>
              <InfoIcon />
              <p>
                NinjaVan Delivery Services will deducted the Pickup fee whenever
                the Package Pickup per day doesn’t meet the requirement.{" "}
                <span>Learn More</span>
              </p>
            </div>
            <div className={classes.summary}>
              <div className={classes.summaryItem}>
                <h4>Vendor</h4>
                <img src={NinjavanLogo} alt="delivery service" />
              </div>
              <div className={classes.summaryItem}>
                <h4>Date Deducted</h4>
                <h3>{dateFormatter({ value: pickupSummary?.summary_date })}</h3>
              </div>
              <div className={classes.summaryItem}>
                <h4>Reference Number</h4>
                <h3>{pickupSummary?.reference_number}</h3>
              </div>
              <div className={classes.summaryItem}>
                <h4>Total Deducted</h4>
                <h3>-{pickupSummary?.total_fee_string}</h3>
              </div>
            </div>
            <hr />
            <div className={classes.deduction}>
              <h3>List of Date Deducted</h3>
              {pickupSummary?.ShopDeliveryOrderPickupSummaryDetails?.length ===
              0 ? (
                <p className={classes.noDeduction}>
                  There are no pickup fee deduction last month
                </p>
              ) : (
                <>
                  <div className={classes.tableHeader}>
                    <p>Deducted Date</p>
                    <p>Order Number</p>
                    <p>Amount</p>
                  </div>
                  {pickupSummary?.ShopDeliveryOrderPickupSummaryDetails?.map(
                    (summaryDetails, indexSummary) => (
                      <div key={indexSummary} className={classes.tableData}>
                        <p>
                          {dateFormatter({
                            value: summaryDetails?.deduct_date,
                          })}
                        </p>
                        <div className={classes.orderNumbers}>
                          {summaryDetails?.ShopDeliveryOrderPickupDetails?.map(
                            (pickupOrder, indexPickupOrder) => (
                              <p key={indexPickupOrder}>
                                {pickupOrder?.order_number}
                              </p>
                            )
                          )}
                        </div>
                        <p>-{summaryDetails?.fee_string}</p>
                      </div>
                    )
                  )}
                </>
              )}
            </div>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalPickupDetails;
