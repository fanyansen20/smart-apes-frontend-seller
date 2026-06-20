// MUI
import CloseIcon from "@mui/icons-material/Close";
import { Backdrop, Box, Fade, IconButton, Modal } from "@mui/material";

// Styles
import classes from "./ModalDisputeOrderHistory.module.scss";

const ModalDisputeOrderHistory = ({
  openModal,
  handleCloseModal,
  orderHistory,
  handleSelectPreviewFile,
}) => {
  const getHistoryText = (text) => {
    const strongWord = text.substring(
      text.indexOf("{") + 1,
      text.lastIndexOf("}")
    );

    const baseText = text.replace(/{.*}/, "");

    return (
      <p>
        {baseText}{" "}
        {strongWord && <span className={classes.strongWord}>{strongWord}</span>}
      </p>
    );
  };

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
          <section className={classes.modalHeader}>
            <p className={classes.modalTitle}>Order History</p>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section className={classes.timeline}>
            <table>
              <tbody>
                {orderHistory?.length > 0 ? (
                  orderHistory.map((item, historyIdx) => (
                    <tr key={historyIdx}>
                      <td className={classes.timelineTitle}>
                        {item.createdAt}
                      </td>
                      <td className={classes.line}>
                        <p></p>
                      </td>
                      <td className={classes.timelineContent}>
                        <div>
                          {getHistoryText(item?.text)}
                          {item?.reason && (
                            <p>
                              Reason:{" "}
                              <span className={classes.textBold}>
                                {item?.reason}
                              </span>
                            </p>
                          )}
                          {item?.description && (
                            <p>
                              Description:{" "}
                              <span className={classes.textBold}>
                                {item?.description}
                              </span>
                            </p>
                          )}
                          <div className={classes.imageContainer}>
                            {item?.attachments?.map(
                              (attachment, attachmentIdx) => {
                                if (attachment?.type === "image") {
                                  return (
                                    <img
                                      onClick={() =>
                                        handleSelectPreviewFile(attachment)
                                      }
                                      key={attachmentIdx}
                                      src={attachment?.url}
                                    />
                                  );
                                }
                                if (attachment?.type === "video") {
                                  return (
                                    <video
                                      onClick={() =>
                                        handleSelectPreviewFile(attachment)
                                      }
                                      preload="metadata"
                                      key={attachmentIdx}
                                      src={attachment?.url}
                                    />
                                  );
                                }
                              }
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td>No order history</td>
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

export default ModalDisputeOrderHistory;
