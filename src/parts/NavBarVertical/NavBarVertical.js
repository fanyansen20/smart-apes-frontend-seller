//React
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useInterval } from "../../hooks/useInterval";
import { useDispatch } from "react-redux";
import { getNewOrders } from "../../store/notifications/newOrderSlice";
import { useSelector } from "react-redux";

//Material UI
import {
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Toolbar,
} from "@mui/material";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import Collapsible from "../../components/collapsible/Collapsible";

//CSS
import classes from "./NavBarVertical.module.scss";

//Images
import { ReactComponent as DashboardIcon } from "../../assets/icons/category.svg";
import { ReactComponent as ProductsIcon } from "../../assets/icons/bag.svg";
import { ReactComponent as OrdersIcon } from "../../assets/icons/send.svg";
// import { ReactComponent as UsersIcon } from "../../assets/icons/3-user.svg";
// import { ReactComponent as StatisticsIcon } from "../../assets/icons/activity.svg";
import { ReactComponent as DecorationsIcon } from "../../assets/icons/edit-square.svg";
import { ReactComponent as FAQIcon } from "../../assets/icons/info-circle.svg";
// import { ReactComponent as ChatIcon } from "../../assets/icons/chat.svg";
import { ReactComponent as SettingIcon } from "../../assets/icons/setting.svg";
import { ReactComponent as WalletIcon } from "../../assets/icons/wallet.svg";
import { ReactComponent as DiscountIcon } from "../../assets/icons/discount.svg";

const MENU_ITEM = [
  { label: "Dashboard", param: "dashboard", icon: <DashboardIcon /> },
  { label: "Products", param: "products", icon: <ProductsIcon /> },
  {
    label: "Orders",
    param: ["orders", "dispute-orders"],
    icon: <OrdersIcon />,
    subItem: [
      { label: "Orders", param: "orders" },
      { label: "Dispute Orders", param: "dispute-orders" },
    ],
  },
  { label: "Promotion", param: "promotion", icon: <DiscountIcon /> },
  { label: "Balance", param: "balance", icon: <WalletIcon /> },
  // { label: "Users", param: "users", icon: <UsersIcon/> },
  // { label: "Statistics", param: "statistics", icon: <StatisticsIcon/> },
  { label: "Decoration", param: "decoration", icon: <DecorationsIcon /> },
];

const NavBarVertical = () => {
  const [activePath, setActivePath] = useState();

  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const {
    name: shopName,
    shop_type,
    logo_url,
  } = useSelector((state) => state.auth?.shopData);
  const { count } = useSelector((state) => state.newOrder);
  const [notification] = useState({
    orders: count,
    "dispute-orders": 0,
  });

  useEffect(() => {
    // Get base path url
    let fullPath = pathname.split("/");
    let currentPath = fullPath[1] ?? null;

    setActivePath(currentPath);
  }, [pathname]);

  // Get new orders on load
  useEffect(() => {
    dispatch(getNewOrders());
  }, []); //eslint-disable-line

  // Get new orders every x seconds
  useInterval(() => dispatch(getNewOrders()), 1000 * 60 * 5);
  // console.log(pathname, "loc");
  return (
    <Drawer variant="permanent" anchor="left" className={classes.drawer}>
      <Toolbar className={classes.toolbar} />
      <List className={classes.menuList}>
        <ListItem className={classes.profileTitle}>
          <ListItemText className={classes.titleText}>YOUR STORE</ListItemText>
        </ListItem>
      </List>
      <Stack
        direction="row"
        spacing={2}
        className={`${classes.storeName} ${classes.contentCenter}`}
      >
        <Avatar alt={shopName} src={logo_url} className={classes.avatar} />
        <Stack direction="column">
          <p className={classes.textName}>{shopName}</p>
          <p className={classes.textStatus}>{shop_type?.replace("_", " ")}</p>
        </Stack>
      </Stack>
      <Divider className={classes.divider} />
      <List className={classes.menuList}>
        <ListItem>
          <ListItemText className={classes.titleText}>MENU</ListItemText>
        </ListItem>
        {MENU_ITEM.map((menu, indexMenu) => {
          if (menu?.subItem) {
            return (
              <Collapsible
                key={indexMenu}
                title={
                  <ListItem
                    className={
                      menu?.param.includes(activePath)
                        ? classes.listItemActive
                        : classes.listItem
                    }
                  >
                    <ListItemIcon>
                      <div className={classes.listIcon}>{menu.icon}</div>
                    </ListItemIcon>
                    <ListItemText>{menu.label}</ListItemText>
                  </ListItem>
                }
              >
                {menu.subItem.map((subMenu, indexSubMenu) => (
                  <div
                    key={indexSubMenu}
                    className={
                      activePath === subMenu.param
                        ? classes.listContentItemsActive
                        : classes.listContentItems
                    }
                  >
                    <Link to={`/${subMenu.param}`}>
                      <p>{subMenu.label}</p>
                    </Link>
                    {notification?.[subMenu.param] > 0 && (
                      <span className={classes.dot}></span>
                    )}
                  </div>
                ))}
              </Collapsible>
            );
          } else {
            return (
              <Link to={`/${menu.param}`} key={indexMenu}>
                <ListItem
                  className={
                    activePath === menu.param
                      ? classes.listItemActive
                      : classes.listItem
                  }
                >
                  <ListItemIcon>
                    <div className={classes.listIcon}>{menu.icon}</div>
                  </ListItemIcon>
                  <ListItemText>{menu.label}</ListItemText>
                </ListItem>
              </Link>
            );
          }
        })}
      </List>
      <Divider className={classes.divider} />
      <List className={classes.menuList}>
        <ListItem>
          <ListItemText className={classes.titleText}>HELP</ListItemText>
        </ListItem>
        <ListItem
          className={
            activePath === "faq" ? classes.listItemActive : classes.listItem
          }
        >
          <ListItemIcon>
            <div className={classes.listIcon}>
              <FAQIcon />
            </div>
          </ListItemIcon>
          <ListItemText>FAQ</ListItemText>
        </ListItem>
        {/* <ListItem
          className={
            activePath === "chat" ? classes.listItemActive : classes.listItem
          }
        >
          <ListItemIcon>
            <div className={classes.listIcon}>
              <ChatIcon />
            </div>
          </ListItemIcon>
          <ListItemText>Live Chat</ListItemText>
        </ListItem> */}
      </List>
      <Divider className={classes.divider} />
      <List className={classes.menuList}>
        <ListItem>
          <ListItemText className={classes.titleText}>ACCOUNT</ListItemText>
        </ListItem>
        <Link to="/settings">
          <ListItem
            className={
              activePath === "settings"
                ? classes.listItemActive
                : classes.listItem
            }
          >
            <ListItemIcon>
              <div className={classes.listIcon}>
                <SettingIcon />
              </div>
            </ListItemIcon>
            <ListItemText>Settings</ListItemText>
          </ListItem>
        </Link>
      </List>
    </Drawer>
  );
};

export default NavBarVertical;
