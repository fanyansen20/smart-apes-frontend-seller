// React
import { useState, useEffect } from "react";
import { axiosInstance } from "../../../../config/api";
import { Link, useParams } from "react-router-dom";
import InnerImageZoom from "react-inner-image-zoom";
import "react-inner-image-zoom/lib/InnerImageZoom/styles.css";

// MUI
import {
  AppBar,
  Button,
  Container,
  Toolbar,
  Typography,
  Divider,
  Tab,
  Tabs,
  Backdrop,
  CircularProgress,
} from "@mui/material";
import { StarRounded } from "@mui/icons-material";

//Carousel
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";

// Assets
import { ReactComponent as Logo } from "../../../../assets/images/smart-apes-logo.svg";
import Footer from "./Footer/Footer";
import NoRatings from "./NoRatings/NoRatings";

// Style
import classes from "./ProductPreview.module.scss";

// Constant
const responsive = {
  superLargeDesktop: {
    // the naming can be any, depends on you.
    breakpoint: { max: 4000, min: 0 },
    items: 3,
  },
};

function tabProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

const ProductPreview = () => {
  const params = useParams();
  const [product, setProduct] = useState();
  const [galleryImage, setGalleryImage] = useState([]);
  const [displayImage, setDisplayImage] = useState();
  const [ratingTab, setRatingTab] = useState(0);
  const [reviews, setReviews] = useState([]);
  const [variants, setVariants] = useState();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(0);

  // Onload
  useEffect(() => {
    getProduct();
    getProductReviews();
  }, []); //eslint-disable-line

  // Get product detail
  const getProduct = async () => {
    try {
      const res = await axiosInstance.get(`/products/${params.productId}`);

      setProduct(res.data);
      setDisplayImage(res.data.cover_image_url_700);

      // Variant Data
      let variant = {};
      if (res.data.variant_details.length > 1) {
        res.data.variant_details[0].variant_combo.forEach((element) => {
          variant[element.name] = [];
        });

        res.data.variant_details.forEach((element) => {
          element.variant_combo.forEach((el) => {
            if (!variant[el.name].includes(el.value)) {
              variant[el.name].push(el.value);
            }
          });
        });
      } else {
        variant = null;
      }

      setVariants(variant);

      // Product images
      const coverImage = res.data.cover_image_url_700;

      const additionalImage = res.data.additional_image_urls.map(
        (additionalImageUrl) => {
          return additionalImageUrl;
        }
      );

      const variantImage = res.data.variant_details.map((imageVariant) => {
        if (imageVariant.image_url_700 !== undefined) {
          return imageVariant.image_url_700;
        }
        return undefined;
      });

      const newImage = [coverImage, ...additionalImage, ...variantImage].filter(
        (item) => item !== undefined
      );
      const uniqImage = new Set(newImage);

      setGalleryImage([...uniqImage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectVariant = (variantIdx) => {
    setSelectedVariant(variantIdx);
  };

  const getProductReviews = async () => {
    try {
      const res = await axiosInstance.get(
        `/products/${params.productId}/reviews?sort_by=rating:desc`
      );

      setReviews(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Image carousel handler
  const changeImageHandler = (newImage) => {
    setDisplayImage(newImage);
  };

  // Handle change rating tab
  const ratingTabChangeHandler = (event, newValue) => {
    setRatingTab(newValue);
  };

  return isLoading ? (
    <div>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </div>
  ) : (
    <div className={classes.container}>
      <AppBar className={classes.menu} position="sticky">
        <Container maxWidth="xl">
          <Toolbar variant="dense" disableGutters>
            <div className={classes.menuContent}>
              <p>
                This is a product preview. Please visit the Marketplace to see
                Live Product.
              </p>
              <Link to="/products">
                <Button size="small">Back to Product List</Button>
              </Link>
            </div>
          </Toolbar>
        </Container>
      </AppBar>
      <div className={classes.containerLogo}>
        <Container maxWidth="xl">
          <Logo />
        </Container>
      </div>
      <Container maxWidth="lg">
        <div className={classes.product}>
          <div className={classes.productImage}>
            <div className={classes.imageContainer}>
              {product?.cover_image_url && (
                <InnerImageZoom
                  className={classes.image}
                  src={displayImage}
                  zoomScale={0.65}
                  width={380}
                  height={330}
                  zoomType="hover"
                />
              )}
              <Carousel
                autoPlay={false}
                swipeable={true}
                draggable={false}
                indicators={false}
                responsive={responsive}
                containerClass={classes.carouselContainer}
                className={classes.carouselContainer}
                infinite={false}
                partialVisible
                removeArrowOnDeviceType={["tablet", "mobile"]}
              >
                {galleryImage.map((image, key) => (
                  <div
                    key={key}
                    className={
                      displayImage === image
                        ? classes.smallImageActive
                        : classes.smallImage
                    }
                    onClick={() => changeImageHandler(image)}
                  >
                    <img
                      src={image}
                      alt="product variant"
                      width="121px"
                      style={{ width: "70px", height: "60px" }}
                    />
                  </div>
                ))}
              </Carousel>
            </div>
          </div>
          <div className={classes.productHeader}>
            <Typography className={classes.productTitle}>
              {product?.title}
            </Typography>
          </div>

          <Typography className={classes.price}>
            {product?.variant_details?.[selectedVariant]?.price_string ||
              product?.variant_details?.[0]?.price_string}
          </Typography>

          <Divider className={classes.divider} />
          <div className={classes.productSeller}>
            <div className={classes.sellerDetails}>
              <img
                className={classes.sellerLogo}
                src={product?.shop_logo_url}
                style={{ width: "47px", height: "47px" }}
                alt="shop logo"
              />
              <div className={classes.seller}>
                <Typography className={classes.sellerName}>
                  {product?.shop_name}
                </Typography>
                <Typography className={classes.sellerLocation}>
                  {product?.shop_address_country_name}
                </Typography>
              </div>
              <Button className={classes.visitButton}>
                <Typography className={classes.buttonText}>
                  Visit Store
                </Typography>
              </Button>
            </div>
            <Divider className={classes.divider} />
          </div>
          <div className={classes.productDetails}>
            {variants && (
              <>
                <Typography className={classes.variantHeader}>
                  Product Variants
                </Typography>
                {Object.keys(variants).map((keyName, i) => (
                  <div key={i}>
                    <p className={classes.variantName}>{keyName}</p>
                    {variants[keyName]?.map((item, index) => (
                      <Button
                        onClick={() => handleSelectVariant(index)}
                        className={
                          index === selectedVariant
                            ? classes.variantButtonActive
                            : classes.variantButton
                        }
                        key={index}
                      >
                        {item}
                      </Button>
                    ))}
                  </div>
                ))}
              </>
            )}

            <Typography className={classes.variantHeader}>
              Specification
            </Typography>
            <div>
              <ul>
                {product?.details?.map((spec, index) => (
                  <li key={index}>
                    {spec.key}: {spec.value}
                  </li>
                ))}
              </ul>
            </div>

            <Divider className={classes.divider} />
            <div className={classes.productDescription}>
              <Typography className={classes.descriptionHeader}>
                Description
              </Typography>
              {product?.desc && (
                <div dangerouslySetInnerHTML={{ __html: product?.desc }} />
              )}
            </div>
          </div>
          <div className={classes.purchaseMenus}></div>
          <div className={classes.ratings}>
            <div className={classes.ratingDiv}>
              <Typography className={classes.header}>Ratings</Typography>
              <Tabs
                className={classes.tabs}
                value={ratingTab}
                onChange={ratingTabChangeHandler}
                aria-label="basic tabs example"
                TabIndicatorProps={{
                  style: {
                    backgroundColor: "#774bf0",
                  },
                }}
              >
                <Tab
                  className={classes.star}
                  label={
                    <div>
                      <StarRounded />
                      <StarRounded />
                      <StarRounded />
                      <StarRounded />
                      <StarRounded />
                    </div>
                  }
                  {...tabProps(0)}
                />
                <Tab
                  className={classes.star}
                  label={
                    <div>
                      <StarRounded />
                      <StarRounded />
                      <StarRounded />
                      <StarRounded />
                    </div>
                  }
                  {...tabProps(1)}
                />
                <Tab
                  className={classes.star}
                  label={
                    <div>
                      <StarRounded />
                      <StarRounded />
                      <StarRounded />
                    </div>
                  }
                  {...tabProps(2)}
                />
                <Tab
                  className={classes.star}
                  label={
                    <div>
                      <StarRounded />
                      <StarRounded />
                    </div>
                  }
                  {...tabProps(3)}
                />
                <Tab
                  className={classes.star}
                  label={
                    <div>
                      <StarRounded />
                    </div>
                  }
                  {...tabProps(4)}
                />
              </Tabs>
              <TabPanel value={ratingTab} index={0}>
                {reviews.length ? (
                  reviews.map(
                    (review) =>
                      review?.ProductReviewMedia &&
                      review?.ProductReviewMedia.length > 0 && (
                        <div key={review?.id} className={classes.rating}>
                          <img
                            className={classes.ratingImage}
                            src={review?.ProductReviewMedia[0].url}
                            alt="product review"
                            style={{ width: "100px", height: "100px" }}
                          />
                          <div className={classes.ratingDetails}>
                            <Typography className={classes.name}>
                              {review?.User.full_name}
                            </Typography>
                            <div className={classes.stars}>
                              {[...Array(review?.rating)].map((e, i) => (
                                <StarRounded key={i} />
                              ))}
                            </div>
                            <Typography className={classes.ratingText}>
                              {review?.detail}
                            </Typography>
                          </div>
                        </div>
                      )
                  )
                ) : (
                  <NoRatings />
                )}
              </TabPanel>
              <TabPanel value={ratingTab} index={1}>
                {reviews.length &&
                  reviews.map(
                    (review) =>
                      review?.rating == 5 && (
                        <div key={review?.id} className={classes.rating}>
                          <img
                            className={classes.ratingImage}
                            src={review?.ProductReviewMedia[0].url}
                            alt="product review"
                            style={{ width: "100px", height: "100px" }}
                          />
                          <div className={classes.ratingDetails}>
                            <Typography className={classes.name}>
                              {review?.User.full_name}
                            </Typography>
                            <div className={classes.stars}>
                              {[...Array(review?.rating)].map((e, i) => (
                                <StarRounded key={i} />
                              ))}
                            </div>
                            <Typography className={classes.ratingText}>
                              {review?.detail}
                            </Typography>
                          </div>
                        </div>
                      )
                  )}
              </TabPanel>
              <TabPanel value={ratingTab} index={2}>
                {reviews.length &&
                  reviews.map(
                    (review) =>
                      review?.rating == 4 && (
                        <div key={review?.id} className={classes.rating}>
                          <img
                            className={classes.ratingImage}
                            src={review?.ProductReviewMedia[0].url}
                            alt="product review"
                            style={{ width: "100px", height: "100px" }}
                          />
                          <div className={classes.ratingDetails}>
                            <Typography className={classes.name}>
                              {review?.User.full_name}
                            </Typography>
                            <div className={classes.stars}>
                              {[...Array(review?.rating)].map((e, i) => (
                                <StarRounded key={i} />
                              ))}
                            </div>
                            <Typography className={classes.ratingText}>
                              {review?.detail}
                            </Typography>
                          </div>
                        </div>
                      )
                  )}
              </TabPanel>
              <TabPanel value={ratingTab} index={3}>
                {reviews.length &&
                  reviews.map(
                    (review) =>
                      review?.rating == 3 && (
                        <div key={review?.id} className={classes.rating}>
                          <img
                            className={classes.ratingImage}
                            src={review?.ProductReviewMedia[0].url}
                            alt="product review"
                            style={{ width: "100px", height: "100px" }}
                          />
                          <div className={classes.ratingDetails}>
                            <Typography className={classes.name}>
                              {review?.User.full_name}
                            </Typography>
                            <div className={classes.stars}>
                              {[...Array(review?.rating)].map((e, i) => (
                                <StarRounded key={i} />
                              ))}
                            </div>
                            <Typography className={classes.ratingText}>
                              {review?.detail}
                            </Typography>
                          </div>
                        </div>
                      )
                  )}
              </TabPanel>
              <TabPanel value={ratingTab} index={4}>
                {reviews.length &&
                  reviews.map(
                    (review) =>
                      review?.rating == 2 && (
                        <div key={review?.id} className={classes.rating}>
                          <img
                            className={classes.ratingImage}
                            src={review?.ProductReviewMedia[0].url}
                            alt="product review"
                            style={{ width: "100px", height: "100px" }}
                          />
                          <div className={classes.ratingDetails}>
                            <Typography className={classes.name}>
                              {review?.User.full_name}
                            </Typography>
                            <div className={classes.stars}>
                              {[...Array(review?.rating)].map((e, i) => (
                                <StarRounded key={i} />
                              ))}
                            </div>
                            <Typography className={classes.ratingText}>
                              {review?.detail}
                            </Typography>
                          </div>
                        </div>
                      )
                  )}
              </TabPanel>
              <TabPanel value={ratingTab} index={5}>
                {reviews.length &&
                  reviews.map(
                    (review) =>
                      review?.rating == 1 && (
                        <div key={review?.id} className={classes.rating}>
                          <img
                            className={classes.ratingImage}
                            src={review?.ProductReviewMedia[0].url}
                            alt="product review"
                            style={{ width: "100px", height: "100px" }}
                          />
                          <div className={classes.ratingDetails}>
                            <Typography className={classes.name}>
                              {review?.User.full_name}
                            </Typography>
                            <div className={classes.stars}>
                              {[...Array(review?.rating)].map((e, i) => (
                                <StarRounded key={i} />
                              ))}
                            </div>
                            <Typography className={classes.ratingText}>
                              {review?.detail}
                            </Typography>
                          </div>
                        </div>
                      )
                  )}
              </TabPanel>
            </div>
          </div>
          {/* <div className="relatedProducts">
            <div className="headerRow">
              <div className="header">
                <Typography className="headerText">Related Products</Typography>
              </div>
            </div>
            <div style={{ display: "flex" }}>
              <Card product={dummyProduct} />
              <Card product={dummyProduct} />
              <Card product={dummyProduct} />
              <Card product={dummyProduct} />
            </div>
          </div> */}
        </div>
        <Footer />
      </Container>
    </div>
  );
};

export default ProductPreview;
