// MUI
import CloseIcon from "@mui/icons-material/Close";
import { Backdrop, Box, Fade, IconButton, Modal } from "@mui/material";

// Styles
import classes from "./ModalBundleDetails.module.scss";

const ModalBundleDetails = ({ openModal, handleCloseModal, bundleData }) => {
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
          <div className={classes.modalHeader}>
            <div>
              <p className={classes.modalTitle}>{bundleData?.name} Details</p>
              <p className={classes.modalSubtitle}>
                This is all the product inside this bundle
              </p>
            </div>
            <IconButton onClick={handleCloseModal}>
              <CloseIcon />
            </IconButton>
          </div>
          <section>
            {bundleData?.items?.map((product, index) => (
              <div key={index} className={classes.productCard}>
                <img
                  className={classes.productImage}
                  src={product?.image_url_500}
                  alt="Product"
                />
                <div>
                  <p className={classes.productName}>{product?.title}</p>
                  <p className={classes.productQty}>Qty: {product?.qty}</p>
                </div>
              </div>
            ))}
          </section>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalBundleDetails;
