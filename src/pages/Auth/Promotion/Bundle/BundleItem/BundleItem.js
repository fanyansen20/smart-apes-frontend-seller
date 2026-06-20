// React
import { useState } from "react";
import { Link } from "react-router-dom";
import useNotification from "../../../../../hooks/useNotification";
import moment from "moment";

// Helpers
import { cancelBundle } from "../../../../../api/bundle/cancelBundle";

// MUI
import { Grid, Button, Tooltip } from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";

// Styles
import classes from "./BundleItem.module.scss";

// Comp
import ModalConfirm from "../Modal/ModalConfirm";
import OrderWarning from "../../../../../components/orders/OrderWarning/OrderWarning";
import ModalShareLink from "../../../../../components/modal/ModalShareLink/ModalShareLink";

// Assets
import TimeIcon from "../../../../../assets/icons/time-circle.svg";
import { ReactComponent as ShareIcon } from "../../../../../assets/icons/share.svg";
import { ReactComponent as InfoIcon } from "../../../../../assets/icons/info.svg";

const BundleItem = ({ bundle, getBundleData }) => {
  const [_msg, sendNotification] = useNotification();
  const [openModalConfirm, setOpenModalConfirm] = useState(false);
  const handleOpenModal = () => setOpenModalConfirm(true);
  const handleCloseModal = () => setOpenModalConfirm(false);

  const [openModalShare, setOpenModalShare] = useState(false);
  const handleOpenModalShare = () => setOpenModalShare(true);
  const handleCloseModalShare = () => setOpenModalShare(false);

  const handleCancelBundle = async () => {
    await cancelBundle(bundle.id)
      .then(() => {
        handleCloseModal();
        getBundleData();
        sendNotification({
          msg: "Bundle successfully canceled",
          variant: "success",
        });
      })
      .catch(() => {
        sendNotification({
          msg: "Unable to cancel bundle",
          variant: "error",
        });
      });
  };

  return (
    <section className={classes.bundleCard}>
      <div className={classes.bundleHeader}>
        <p
          className={
            classes[`bundleStatus__${bundle?.status.replace(" ", "_")}`]
          }
        >
          {bundle?.status}
        </p>
        <p>-</p>
        <p>{bundle?.code}</p>
        <img src={TimeIcon} alt="time" />
        <p>
          {moment(bundle?.start_date).format("D MMMM YYYY HH:mm")} -{" "}
          {moment(bundle?.end_date).format("D MMMM YYYY HH:mm")}
        </p>
      </div>
      {bundle?.problems?.length > 0 && bundle?.status !== "ENDED" && (
        <section className={classes.warningSign}>
          {bundle?.problems?.map((warning, index) => (
            <OrderWarning
              key={index}
              content={
                <p>
                  {warning}
                  <span className={classes.learnMore}>. Learn More</span>
                </p>
              }
              type="error"
              length={5.5}
            />
          ))}
        </section>
      )}

      <Grid container className={classes.bundleContent} spacing={2.5}>
        <Grid item md={5} xs={12}>
          {bundle?.items?.map((bundleProduct, index) => (
            <img
              key={index}
              src={bundleProduct?.cover_image_url}
              alt={bundleProduct?.name}
            />
          ))}
        </Grid>
        <Grid
          item
          md={2}
          xs={4}
          display="flex"
          flexDirection="column"
          justifyContent="center"
        >
          <p className={classes.infoTitle}>Bundle Name</p>
          <p className={classes.infoText}>{bundle?.name}</p>
        </Grid>
        <Grid
          item
          md={2}
          xs={4}
          display="flex"
          flexDirection="column"
          justifyContent="center"
        >
          <p className={classes.infoTitle}>Quota</p>
          <p className={classes.infoText}>{bundle?.total_quota}</p>
        </Grid>
        <Grid
          item
          md={3}
          xs={4}
          display="flex"
          justifyContent="flex-end"
          alignItems="flex-start"
        >
          <Tooltip title="See Bundle details" placement="top" arrow>
            <Link to={`/promotion/bundle/${bundle?.id}/details`}>
              <Button>
                <InfoIcon />
              </Button>
            </Link>
          </Tooltip>
          <Tooltip title="Share bundle link" placement="top" arrow>
            <Button onClick={handleOpenModalShare}>
              <ShareIcon />
            </Button>
          </Tooltip>
          {bundle?.status !== "ENDED" && (
            <Tooltip title="Cancel Bundle" placement="top" arrow>
              <Button onClick={handleOpenModal}>
                <CancelIcon fontSize="14" />
              </Button>
            </Tooltip>
          )}
        </Grid>
      </Grid>
      <ModalConfirm
        openModalConfirm={openModalConfirm}
        handleCloseModalConfirm={handleCloseModal}
        actionConfirm={handleCancelBundle}
        type="CANCEL"
      />
      <ModalShareLink
        openModal={openModalShare}
        handleCloseModal={handleCloseModalShare}
        modalTitle="Share Bundle"
        itemImage={bundle?.items?.[0]?.cover_image_url}
        itemTitle={bundle?.name}
        itemLink={`${process.env.REACT_APP_MARKETPLACE_URL}/bundles/${bundle?.items?.[0]?.product_id}`}
      />
    </section>
  );
};

export default BundleItem;
