import { Menu } from "@mui/material";

const Dropdown = ({ children, anchorEl, open, onClose, ...props }) => {
  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "right",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      {...props}
    >
      {children}
    </Menu>
  );
};

export default Dropdown;
