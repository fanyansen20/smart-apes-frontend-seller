// Helper
import moment from "moment";

// MUI & Styles
import { Modal, Box, Fade, Backdrop, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import classes from "./ModalDetailReference.module.scss";

const ModalDetailReference = ({
  openModalDetailReference,
  handleCloseModalDetailReference,
  transactionDetails,
}) => {
  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={openModalDetailReference}
      onClose={handleCloseModalDetailReference}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade className={classes.modal} in={openModalDetailReference}>
        <Box>
          <section className={classes.header}>
            <p className={classes.modalTitle}>
              Details of Ref. No {transactionDetails?.ref_code}
            </p>
            <IconButton onClick={handleCloseModalDetailReference}>
              <CloseIcon />
            </IconButton>
          </section>
          <section className={classes.details}>
            <div className={classes.detailItem}>
              <p className={classes.detailTitle}>Bank Name</p>
              <div className={classes.logoWrapper}>
                <img
                  src={transactionDetails?.withdrawBank?.logo_url}
                  alt={transactionDetails?.withdrawBank?.name}
                />
                <p className={classes.detailContent}>
                  {transactionDetails?.withdrawBank?.name}
                </p>
              </div>
            </div>
            <div className={classes.detailItem}>
              <p className={classes.detailTitle}>Account Number</p>
              <p className={classes.detailContent}>
                {transactionDetails?.account_number}
              </p>
            </div>
            <div className={classes.detailItem}>
              <p className={classes.detailTitle}>Account Name</p>
              <p className={classes.detailContent}>
                {transactionDetails?.account_name}
              </p>
            </div>
            <div className={classes.detailItem}>
              <p className={classes.detailTitle}>Withdraw Amount</p>
              <p className={classes.detailContent}>
                {transactionDetails?.amount_string}
              </p>
            </div>
            <div className={classes.detailItem}>
              <p className={classes.detailTitle}>Status</p>
              <p className={classes.detailContent}>
                {transactionDetails?.status}
              </p>
            </div>
          </section>
          <section className={classes.timeline}>
            <table>
              <tbody>
                {transactionDetails?.status_history?.length > 0 ? (
                  transactionDetails.status_history.map((item, index) => (
                    <tr key={index}>
                      <td className={classes.timelineTitle}>
                        {moment(item?.date).format("D MMMM YYYY")}
                        <br />
                        {moment(item?.date).format("HH:mm")}
                      </td>
                      <td className={classes.line}>
                        <p></p>
                      </td>
                      <td className={classes.timelineContent}>
                        {item?.status}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td>No balance history</td>
                  </tr>
                )}
              </tbody>
            </table>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalDetailReference;
