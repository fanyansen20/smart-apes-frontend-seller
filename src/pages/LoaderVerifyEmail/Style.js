import { styled } from "@mui/material/styles";
import CircularProgress from "@mui/material/CircularProgress";

export const StyledCircularProgress = styled(CircularProgress)({
  marginTop: "57px",
  animationDuration: "5s", // Change this value to adjust the animation speed
  borderRadius: "100px",
  "& .MuiCircularProgress-circleIndeterminate": {
    color: "#7E54F1",
    strokeWidth: 3,
  },
});

export const GridContainerStyles = {
  height: "97vh",
};
