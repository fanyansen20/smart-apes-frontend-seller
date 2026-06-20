// React
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// Helpers
import { BUNDLE_CATEGORIES } from "../../../api/bundle/getBundles";
import { getBundles } from "../../../api/bundle/getBundles";

// MUI
import { Grid, Button, Divider } from "@mui/material";
import AddBoxIcon from "@mui/icons-material/AddBox";
// import PlayCircleIcon from "@mui/icons-material/PlayCircle";

// Components
import BundleItem from "./Bundle/BundleItem/BundleItem";

// Styles
import classes from "./Promotion.module.scss";

// Assets
import { ReactComponent as NoBundleIllustration } from "../../../assets/images/illustration-bundle.svg";

const Promotion = () => {
  const [activeCategory, setActiveCategory] = useState("ALL_BUNDLE");
  const [allBundleCount, setAllBundleCount] = useState(0);
  const [bundles, setBundles] = useState([]);

  const getBundleData = async () => {
    try {
      const bundleData = await getBundles(activeCategory);
      setAllBundleCount(bundleData?.[0]?.data?.total_results);
      setBundles(bundleData?.[1]?.data?.results);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getBundleData();
  }, [activeCategory]);

  return (
    <Grid container className={classes.promotionContainer} spacing={2}>
      <Grid item md={12} xs={12}>
        <section className={classes.pageHeader}>
          <h1>Promotion</h1>
          {allBundleCount > 0 && (
            <Link to={`/promotion/bundle/add`}>
              <Button startIcon={<AddBoxIcon />}>Add New Bundle</Button>
            </Link>
          )}
        </section>
      </Grid>
      {allBundleCount > 0 ? (
        <>
          <Grid item md={12} xs={12}>
            <section className={classes.banner}>
              <h3>Get to know Bundle Promotion better!</h3>
              <h5>
                Check our FAQ and Discussion about the
                <br /> Bundle to better know this Features!
              </h5>
              <div className={classes.btnGroup}>
                <Button>Check the Bundle FAQ</Button>
                {/* <Button startIcon={<PlayCircleIcon />}>Video Guide</Button> */}
              </div>
            </section>
          </Grid>
          <Grid item md={12} xs={12}>
            <section className={classes.bundleContainer}>
              <div className={classes.bundleCategories}>
                {BUNDLE_CATEGORIES.map((bundle, index) => (
                  <p
                    key={index}
                    className={
                      activeCategory === bundle.param
                        ? classes.bundleStatus__active
                        : classes.bundleStatus
                    }
                    onClick={() => setActiveCategory(bundle.param)}
                  >
                    {bundle.label}
                  </p>
                ))}
              </div>
              <Divider />
              {bundles?.length > 0 ? (
                <Grid container className={classes.bundleItems} spacing={2}>
                  {bundles?.map((bundle, index) => (
                    <Grid item key={index} md={12} xs={12}>
                      <BundleItem
                        bundle={bundle}
                        getBundleData={getBundleData}
                      />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Grid item md={12} xs={12}>
                  <section className={classes.noBundle}>
                    <NoBundleIllustration />
                    <h3>Let’s Create a Bundle!</h3>
                    <h5>
                      Explore the powerful bundle feature right now. Start
                      <br /> creating new bundle to increase your income
                    </h5>
                  </section>
                </Grid>
              )}
            </section>
          </Grid>
        </>
      ) : (
        <Grid item md={12} xs={12}>
          <section className={classes.noBundle}>
            <NoBundleIllustration />
            <h3>Let’s Create a Bundle!</h3>
            <h5>
              Explore the powerful bundle feature right now. Start
              <br /> creating new bundle to increase your income
            </h5>
            <Link to={`/promotion/bundle/add`}>
              <Button startIcon={<AddBoxIcon />}>Add New Bundle</Button>
            </Link>
          </section>
        </Grid>
      )}
    </Grid>
  );
};

export default Promotion;
