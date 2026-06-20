//React
import { useState } from "react";
import { useNavigate } from "react-router-dom";

//Material UI
import { AppBar, Avatar, MenuItem, Menu, Toolbar } from "@mui/material";

//Redux
import { useSelector, useDispatch } from "react-redux";
import { handleLogout } from "../../store/auth/authSlice";

//Components
import SearchInput from "../../components/input/SearchInput/SearchInput";

//CSS
import classes from "./NavBarHorizontal.module.scss";

//Images
import { ReactComponent as Brand } from "../../assets/images/brand.svg";
import { KeyboardArrowDown } from "@mui/icons-material";
// import { Notifications } from "@mui/icons-material";
import NavbarBg from "../../assets/images/navbar-bg.svg";

const NavBarHorizontal = () => {
  //Get Redux state
  const { userData } = useSelector((store) => store.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // State for dropdown
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClickDropdown = (event) => {
    !anchorEl ? setAnchorEl(event.currentTarget) : setAnchorEl(null);
  };

  // Handle sign out
  const handleSignOut = async () => {
    setAnchorEl(null);
    await dispatch(handleLogout());
    return navigate("/login");
  };

  // Close dropdown
  const handleCloseDropdown = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar
      className={classes.navigation}
      position="fixed"
      style={{ backgroundImage: `url(${NavbarBg})` }}
    >
      <Toolbar className={classes.toolbar}>
        <div className={classes.logoDiv}>
          <Brand />
          <p>Seller</p>
        </div>

        <div className={classes.search}>
          <SearchInput />
        </div>
        <div className={classes.userMenu}>
          {/* <Notifications /> */}
          <Avatar src={userData.profile_pic} alt={userData.full_name} />
          <p>{userData.full_name}</p>
          <KeyboardArrowDown onClick={handleClickDropdown} />
          <Menu
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            sx={{
              zIndex: 1500,
            }}
            open={open}
            onClose={handleCloseDropdown}
            PaperProps={{
              sx: {
                mt: 1,
                borderRadius: 3,
                "& .MuiMenu-list": {
                  width: "7em",
                  color: "#7A7A7A",
                },
                "& .MuiMenuItem-root ": {
                  fontFamily: '"Poppins"',
                  fontWeight: "600",
                },
              },
            }}
          >
            <MenuItem onClick={handleSignOut}>Sign Out</MenuItem>
          </Menu>
        </div>
      </Toolbar>
    </AppBar>
  );
};

export default NavBarHorizontal;
