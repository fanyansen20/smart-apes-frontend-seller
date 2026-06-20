// MUI
import { Grid } from "@mui/material";

// Assets
import FooterBackground from "../../../../../assets/images/footer-mask.svg";
import { ReactComponent as Visa } from "../../../../../assets/images/visa-mastercard.svg";
import NinjaVan from "../../../../../assets/images/ninja-van.png";
import { ReactComponent as FacebookIcon } from "../../../../../assets/icons/facebook.svg";
import { ReactComponent as InstagramIcon } from "../../../../../assets/icons/instagram.svg";
import { ReactComponent as LinkedinIcon } from "../../../../../assets/icons/linkedin.svg";
import classes from "./Footer.module.scss";

// Constant
const usefulLinks = [
  { label: "Help Centre", link: "" },
  { label: "How to Buy", link: "" },
  { label: "How to Sell", link: "" },
  { label: "Payment Methods", link: "" },
  { label: "Members Coin", link: "" },
  { label: "Members Guarantee", link: "" },
  { label: "Return & Refund", link: "" },
  { label: "Members Benefits", link: "" },
];

const countries = [
  { label: "Singapore", link: "" },
  { label: "Indonesia", link: "" },
  { label: "Thailand", link: "" },
  { label: "Malaysia", link: "" },
  { label: "Vietnam", link: "" },
  { label: "Philipines", link: "" },
];

const Footer = () => {
  return (
    <div
      style={{
        backgroundImage: `linear-gradient(96.12deg, #8CADEC -3.4%, #9B39DA  104.9%)`,
      }}
      className={classes.container}
    >
      <Grid
        sx={{
          backgroundImage: `url(${FooterBackground})`,
          backgroundSize: "cover",
          minHeight: "200px",
          padding: "1.5em 2em",
        }}
        container
        spacing={2}
      >
        <Grid item md={3} xs={6}>
          <h5>Useful Links</h5>
          {usefulLinks.map((item, index) => (
            <a href={item.link} key={index}>
              <h6>{item.label}</h6>
            </a>
          ))}
        </Grid>
        <Grid
          sx={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
          item
          md={3}
          xs={6}
        >
          <div>
            <h5>Payment</h5>
            <Visa />
          </div>
          <div>
            <h5>Logistic</h5>
            <img src={NinjaVan} alt="ninja van logo" />
          </div>
        </Grid>
        <Grid item md={3} xs={6}>
          <h5>Follow Us</h5>
          <div className={classes.socialMedia}>
            <FacebookIcon />
            <h6>Smart Apes</h6>
          </div>
          <div className={classes.socialMedia}>
            <InstagramIcon />
            <h6>smartapes.official</h6>
          </div>
          <div className={classes.socialMedia}>
            <LinkedinIcon />
            <h6>smartapes.official</h6>
          </div>
        </Grid>
        <Grid item md={3} xs={6}>
          <h5>Visit</h5>
          {countries.map((item, index) => (
            <a href={item.link} key={index}>
              <h6>Smart Apes {item.label}</h6>
            </a>
          ))}
        </Grid>
        <Grid item md={4} xs={12}></Grid>
        <Grid item md={4} xs={12}>
          <h5 style={{ textAlign: "center", paddingTop: "2em", margin: "0" }}>
            © 2022 Smart Apes. All Right Reserved
          </h5>
        </Grid>
        <Grid item md={4} xs={12}>
          <div className={classes.contact}>
            <p>Contact Us</p>
            <p>Terms of Services</p>
          </div>
        </Grid>
      </Grid>
    </div>
  );
};

export default Footer;
