// React
import { Outlet } from "react-router-dom";

// MUI
import { Tooltip, Fab } from "@mui/material";
import { KeyboardArrowUp } from "@mui/icons-material";

// Components
import NavBarHorizontal from "../../parts/NavBarHorizontal/NavBarHorizontal";
import NavBarVertical from "../../parts/NavBarVertical/NavBarVertical";
import ScrollToTop from "../../components/ScrollToTop/ScrollToTop";

// Style
import classes from "../../pages/Auth/Dashboard/Dashboard.module.scss";

const GeneralLayout = (props) => {
  return (
    <div
      className={classes.container}
      style={{ minHeight: "100vh", backgroundColor: "#e5e5e5" }}
    >
      <NavBarHorizontal />
      <NavBarVertical />

      <div className={classes.content}>
        <div id="back-to-top-anchor"></div>

        <Outlet />
        <ScrollToTop {...props}>
          <Tooltip title="Scroll To Top">
            <Fab
              className={classes.fabButton}
              size="small"
              aria-label="scroll back to top"
            >
              <KeyboardArrowUp />
            </Fab>
          </Tooltip>
        </ScrollToTop>
        <div style={{ height: "50px" }}></div>
      </div>
    </div>
  );
};

export default GeneralLayout;
