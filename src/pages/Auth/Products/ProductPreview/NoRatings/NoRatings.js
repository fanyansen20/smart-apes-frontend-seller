// Style
import classes from "./NoRatings.module.scss";

// Assets
import { ReactComponent as NoRatingImage } from "../../../../../assets/images/no-ratings.svg";

const NoRatings = () => {
  return (
    <div className={classes.container}>
      <NoRatingImage />
      <h3>No Ratings</h3>
      <h5>No Ratings for this product yet.</h5>
    </div>
  );
};

export default NoRatings;
