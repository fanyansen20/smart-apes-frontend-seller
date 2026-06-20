// React
import isAfter from "date-fns/isAfter";
import { useState } from "react";
import { useDispatch } from "react-redux";
import useModal from "../../../../hooks/useModal";
import useNotification from "../../../../hooks/useNotification";
import {
  acceptRefund,
  getDisputeOrders,
  rejectRefund,
} from "../../../../store/disputeOrders/disputeOrderSlice";

// MUI
import { Button, Grid, MenuItem } from "@mui/material";
// import InfoIcon from "@mui/icons-material/Info";

// Styles
import classes from "./DisputeItem.module.scss";

// Assets
import ProfileIcon from "../../../../assets/icons/profile.svg";
import TimeIcon from "../../../../assets/icons/time-circle.svg";

// Components
import DropdownButton from "../../../../components/buttons/DropdownButton/DropdownButton";
import Dropdown from "../../../../components/dropdown/Dropdown";
import ModalAction from "../../../../components/modal/ModalAction/ModalAction";
import OrderWarning from "../../../../components/orders/OrderWarning/OrderWarning";
import ModalReturnAddress from "../ModalReturnAddress/ModalReturnAddress";
import ModalDisputeOrderHistory from "./components/ModalDisputeOrderHistory";
import ModalPreview from "./components/ModalPreview";
import ModalReject from "./components/ModalReject";
import ModalSendReplacement from "./components/ModalSendReplacement";

// Const
import {
  ACTION_DROPDOWN,
  REJECT_REFUND_OPTIONS,
} from "../constant/disputeItemConstant";
import { DISPUTED_ORDER_STATUS } from "../constant/disputeOrdersConstant";

const DisputeItem = ({
  disputeOrder,
  queryStatus,
  querySubstatus,
  limit,
  page,
}) => {
  const dispatch = useDispatch();
  const [_msg, sendNotification] = useNotification();
  const [selectedPreviewFile, setSelectedPreviewFile] = useState({});

  const [anchorAction, setAnchorAction] = useState(null);
  const openAction = Boolean(anchorAction);
  const handleOpenAction = (event) => {
    setAnchorAction(event.currentTarget);
  };
  const handleCloseAction = () => {
    setAnchorAction(null);
  };

  // Modals
  const [openOrderHistory, handleOpenOrderHistory, handleCloseOrderHistory] =
    useModal();
  const [openPreview, handleOpenPreview, handleClosePreview] = useModal();
  const [openRejectRefund, handleOpenRejectRefund, handleCloseRejectRefund] =
    useModal();
  const [openReturnAddress, handleOpenReturnAddress, handleCloseReturnAddress] =
    useModal();
  const [openConfirm, handleOpenConfirm, handleCloseConfirm] = useModal();
  const [
    openSendReplacement,
    handleOpenSendReplacement,
    handleCloseSendReplacement,
  ] = useModal();

  const handleSelectPreviewFile = (fileObject) => {
    setSelectedPreviewFile(fileObject);
    handleCloseOrderHistory();
    handleOpenPreview();
  };

  const handleTakeAction = async (actionParam, orderId) => {
    try {
      handleCloseAction();

      switch (actionParam) {
        case "REFUND":
          await dispatch(acceptRefund({ disputedOrderId: orderId })).unwrap();
          break;
        case "RETURN_REFUND":
          handleOpenReturnAddress();
          return;
        case "REJECT_REFUND":
          handleOpenRejectRefund();
          return;

        default:
          throw new Error("Unable to update disputed order");
      }

      dispatch(
        getDisputeOrders({
          status: querySubstatus || queryStatus,
          limit,
          page,
        })
      );

      sendNotification({
        msg: "Disputed order updated successfully",
        variant: "success",
      });
    } catch (error) {
      sendNotification({
        msg: error?.response?.message || "Unable to update disputed order",
        variant: "error",
      });
    }
  };

  const renderOrderAlert = () => {
    const isSLAUnbreached = isAfter(
      new Date(disputeOrder?.deadlineDate),
      new Date()
    );

    switch (disputeOrder?.status) {
      case DISPUTED_ORDER_STATUS.RETURN_INITIATED:
        return isSLAUnbreached
          ? "Please wait until buyer confirm the solution for this Disputed Order."
          : "";

      default:
        return "";
    }
  };

  const callbackRejectRefund = async ({ disputedOrderId, payload }) => {
    return dispatch(rejectRefund({ disputedOrderId, payload })).unwrap();
  };

  return (
    <div data-testid="dispute-item-container" className={classes.container}>
      <div className={classes.notch}></div>
      <div className={classes.cardHeader}>
        <div className={classes.cardHeaderLeft}>
          <p>
            <span
              className={`${classes.disputeState} ${
                classes[`disputeState__${disputeOrder?.status}`]
              } `}
            >
              {disputeOrder?.status?.replace("_", " ")}
            </span>
            <span className={classes.text}>-</span>
            <span className={classes.orderNo}>
              {disputeOrder?.orderReferenceCode}
            </span>
          </p>
          <p>
            <img src={ProfileIcon} alt="profile" />
            <span className={classes.text}>{disputeOrder?.buyerName}</span>
          </p>
          <p>
            <img src={TimeIcon} alt="time" />
            <span className={classes.text}>{disputeOrder?.createdAt}</span>
          </p>
        </div>
        <div className={classes.cardHeaderRight}></div>
      </div>
      {renderOrderAlert() && (
        <div className={classes.alertSection}>
          <OrderWarning
            content={<p>{renderOrderAlert()}</p>}
            type="primary"
            length={6}
          />
        </div>
      )}

      <div className={classes.cardContent}>
        <Grid container>
          <Grid item md={4}>
            {disputeOrder?.items?.map((product, index) => (
              <div key={index} className={classes.productContainer}>
                <img
                  className={classes.productImage}
                  src={product?.imageUrl}
                  alt="Product"
                />
                <div>
                  <p className={classes.productName}>{product?.name}</p>
                  <div className={classes.priceContainer}>
                    <p className={classes.productPrice}>
                      {product?.quantity} &times; {product?.unitPrice}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Grid>
          <Grid item md={8}>
            <div className={classes.containerInfo}>
              <Grid container>
                <Grid item md={9} xs={9}>
                  <h5>Details</h5>
                  <table>
                    <tbody>
                      <tr>
                        <td>
                          <div>
                            <p className={classes.infoTitle}>Refund Date</p>
                            <p className={classes.infoText}>
                              {disputeOrder?.refundDate}
                            </p>
                          </div>
                        </td>
                        <td>
                          <p className={classes.infoTitle}>Refund Amount</p>
                          <p className={classes.infoText}>
                            {disputeOrder?.refundAmount?.totalItemPrice} +
                            {disputeOrder?.refundAmount?.deliveryFee} (Delivery
                            Fee)
                          </p>
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={2}>
                          <div>
                            <p className={classes.infoTitle}>Return Reason</p>
                            <p className={classes.infoText}>
                              {disputeOrder?.complaintReason}
                            </p>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </Grid>
                <Grid item md={3} xs={3}>
                  <div className={classes.actionSection}>
                    {disputeOrder?.status === "REFUND_INITIATED" && (
                      <div
                        data-testid="btn-take-action"
                        className={classes.takeActionBtn}
                      >
                        <DropdownButton
                          fullWidth
                          isOpen={openAction}
                          onClick={handleOpenAction}
                        >
                          Take on Action
                        </DropdownButton>
                        <Dropdown
                          anchorEl={anchorAction}
                          open={openAction}
                          onClose={handleCloseAction}
                          MenuListProps={{
                            sx: {
                              minWidth:
                                anchorAction && anchorAction.offsetWidth,
                            },
                          }}
                        >
                          {ACTION_DROPDOWN.map((dropdownItem, index) => (
                            <MenuItem
                              key={index}
                              onClick={() =>
                                handleTakeAction(
                                  dropdownItem.param,
                                  disputeOrder?.id
                                )
                              }
                              disabled={dropdownItem.disabled}
                              divider={index < ACTION_DROPDOWN.length}
                            >
                              <h5>{dropdownItem.label}</h5>
                            </MenuItem>
                          ))}
                        </Dropdown>
                      </div>
                    )}
                    <div>
                      <Button
                        data-testid="btn-order-history"
                        onClick={handleOpenOrderHistory}
                        size="small"
                      >
                        See Disputed History
                      </Button>
                    </div>
                  </div>
                </Grid>
              </Grid>
            </div>
          </Grid>
        </Grid>
      </div>
      <ModalDisputeOrderHistory
        openModal={openOrderHistory}
        handleCloseModal={handleCloseOrderHistory}
        orderHistory={disputeOrder?.histories}
        handleSelectPreviewFile={handleSelectPreviewFile}
      />
      <ModalPreview
        openModal={openPreview}
        handleCloseModal={handleClosePreview}
        handleOpenModalOrderHistory={handleOpenOrderHistory}
        previewFile={selectedPreviewFile}
      />
      <ModalReject
        openModal={openRejectRefund}
        title="Reject Refund Request"
        rejectReasons={REJECT_REFUND_OPTIONS}
        disputeOrder={disputeOrder}
        queryStatus={queryStatus}
        querySubstatus={querySubstatus}
        handleCloseModal={handleCloseRejectRefund}
        callback={callbackRejectRefund}
      />
      <ModalReturnAddress
        openModal={openReturnAddress}
        handleCloseModal={handleCloseReturnAddress}
        disputeOrder={disputeOrder}
      />
      <ModalAction
        openModal={openConfirm}
        handleCloseModal={handleCloseConfirm}
        title="Confirmation Return Item"
        content="Are you sure want to confirm this return item?"
      />
      <ModalSendReplacement
        openModal={openSendReplacement}
        handleCloseModal={handleCloseSendReplacement}
      />
    </div>
  );
};

export default DisputeItem;
