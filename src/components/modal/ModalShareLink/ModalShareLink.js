import { Backdrop, Modal, Fade, Box, IconButton } from "@mui/material";
import {
  WhatsappShareButton,
  WhatsappIcon,
  LineShareButton,
  LineIcon,
  FacebookShareButton,
  FacebookIcon,
  TelegramShareButton,
  TelegramIcon,
  TwitterShareButton,
  TwitterIcon,
} from "react-share";
import CloseIcon from "@mui/icons-material/Close";
import { ReactComponent as CopyLink } from "../../../assets/icons/copy-link.svg";
import useNotification from "../../../hooks/useNotification";
import classes from "./ModalShareLink.module.scss";

const ModalShareLink = ({
  openModal,
  handleCloseModal,
  modalTitle,
  itemImage,
  itemTitle,
  itemLink,
}) => {
  const [_msg, sendNotification] = useNotification();

  const socialMedia = [
    { title: "WhatsApp", button: WhatsappShareButton, icon: WhatsappIcon },
    { title: "Line", button: LineShareButton, icon: LineIcon },
    { title: "Facebook", button: FacebookShareButton, icon: FacebookIcon },
    { title: "Telegram", button: TelegramShareButton, icon: TelegramIcon },
    { title: "Twitter", button: TwitterShareButton, icon: TwitterIcon },
  ];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(itemLink);

      sendNotification({
        msg: "Bundle link copied successfully",
        variant: "success",
      });
    } catch (err) {
      sendNotification({
        msg: "Unable to copy bundle link",
        variant: "error",
      });
    }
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
          <section className={classes.header}>
            <h1>{modalTitle}</h1>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </section>
          <section>
            <div className={classes.shareItem}>
              <img src={itemImage} alt="preview" />
              <h3>{itemTitle}</h3>
            </div>
          </section>
          <section>
            <h3>Share with</h3>
            <div className={classes.shareButtonContainer}>
              {socialMedia.map((media, index) => {
                const ShareButton = media.button;
                const ShareIcon = media.icon;
                return (
                  <div key={index} className={classes.shareButton}>
                    <ShareButton url={itemLink}>
                      <ShareIcon size={50} round />
                    </ShareButton>
                    <p>{media.title}</p>
                  </div>
                );
              })}
              <div className={classes.copyLink}>
                <CopyLink onClick={handleCopyLink} />
                <p>Copy Link</p>
              </div>
            </div>
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalShareLink;
