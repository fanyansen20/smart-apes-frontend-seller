//MUI
import { Modal, Fade, Box, Grid, Backdrop, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

//Styles
import classes from "../ModalFilterProducts/ModalFilterProducts.module.scss";

//Assets
import ModalIllustration from "../../../assets/images/order-details.png";

const ModalProductSettings = ({ open, handleClose, product }) => {
  const getVariantCount = () => {
    let count = product?.variant_details?.length;

    return count;
  };
  return (
    <Modal
      aria-labelledby="transition-modal-title"
      aria-describedby="transition-modal-description"
      open={open}
      onClose={handleClose}
      closeAfterTransition
      BackdropComponent={Backdrop}
      BackdropProps={{
        timeout: 500,
      }}
    >
      <Fade
        className={classes.modal}
        sx={{
          backgroundImage: `url(${ModalIllustration})`,
        }}
        in={open}
      >
        <Box className={classes.containerContent}>
          <Grid container>
            <Grid item md={12} xs={12}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                }}
              >
                <p className={classes.modalTitle}>Product Settings</p>
                <IconButton onClick={handleClose} aria-label="delete">
                  <CloseIcon />
                </IconButton>
              </div>
            </Grid>
            <Grid sx={{ marginTop: "1rem" }} item md={12} xs={12}>
              <Grid
                container
                columnSpacing={2}
                rowSpacing={3}
                className={classes.content}
              >
                <Grid item md={4} xs={4}>
                  <h5>Featured Products</h5>
                  <p className={classes.productInfo}>
                    {product?.is_featured ? "Featured" : "Not Featured"}
                  </p>
                </Grid>
                <Grid item md={4} xs={4}>
                  <h5>Variant Total</h5>
                  <p className={classes.productInfo}>{getVariantCount()}</p>
                </Grid>
                <Grid item md={4} xs={4}>
                  <h5>Minimum Order</h5>
                  <p className={classes.productInfo}>
                    {product?.main_variant?.min_order}
                  </p>
                </Grid>
                <Grid item md={4} xs={4}>
                  <h5>Product Weight</h5>
                  <p className={classes.productInfo}>
                    {product?.main_variant?.weight?.value} Gram
                  </p>
                </Grid>
                <Grid item md={4} xs={4}>
                  <h5>Product Volume</h5>
                  <p className={classes.productInfo}>
                    {product?.main_variant?.dimension?.length}
                    <span style={{ textTransform: "lowercase" }}>
                      {product?.main_variant?.dimension?.unit}
                    </span>{" "}
                    × {product?.main_variant?.dimension?.width}
                    <span style={{ textTransform: "lowercase" }}>
                      {product?.main_variant?.dimension?.unit}
                    </span>{" "}
                    × {product?.main_variant?.dimension?.height}
                    <span style={{ textTransform: "lowercase" }}>
                      {product?.main_variant?.dimension?.unit}
                    </span>
                  </p>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </Box>
      </Fade>
    </Modal>
  );
};

export default ModalProductSettings;
