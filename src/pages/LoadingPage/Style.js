import { styled } from "@mui/material/styles";
import CircularProgress from "@mui/material/CircularProgress";

export const StyledCircularProgress = styled(CircularProgress)({
  marginTop: "2vw",
  animationDuration: "5s", // Change this value to adjust the animation speed
  borderRadius: "100px",
  "& .MuiCircularProgress-circleIndeterminate": {
    color: "#7E54F1",
    strokeWidth: 3,
  },
});

export const GridContainerStyles = {
  marginTop: 0,
  height: "100%",
  position: "fixed",
  backgroundColor: "#FFFFFF",
};

export const shortTitleMessageStyles = {
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "700",
  fontSize: "2vw",
};

export const shortDescMessageStyles = {
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "600",
  fontSize: "0.9vw",
  color: "#9F9F9F",
};
