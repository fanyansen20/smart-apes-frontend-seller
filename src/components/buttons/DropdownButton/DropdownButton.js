import SecondaryButton from "../SecondaryButton/SecondaryButton";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

const DropdownButton = ({ children, isOpen, ...props }) => {
  return (
    <SecondaryButton
      {...props}
      endIcon={isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
    >
      {children}
    </SecondaryButton>
  );
};

export default DropdownButton;
