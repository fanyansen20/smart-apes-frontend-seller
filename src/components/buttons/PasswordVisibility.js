import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { Fragment } from "react";

const PasswordVisibilityIcon = (props) => {
  const visibility = props.visible;
  return (
    <Fragment>
      {visibility && (
        <VisibilityIcon
          data-testid="visible-on-icon"
          sx={{ cursor: "pointer" }}
        />
      )}
      {!visibility && (
        <VisibilityOffIcon
          data-testid="visible-off-icon"
          sx={{ cursor: "pointer" }}
        />
      )}
    </Fragment>
  );
};

export default PasswordVisibilityIcon;
