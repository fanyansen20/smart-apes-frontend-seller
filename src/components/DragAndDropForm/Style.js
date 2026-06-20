import { styled } from "@mui/material/styles";
import ClearIcon from "@mui/icons-material/Clear";
import UploadFrame from "../../assets/images/UploadFrame.svg";

export const ImageItem = styled("img")(() => ({
  objectFit: "fill",
  width: "477px",
  height: "100%",
  border: "1px solid #D4D4D4",
  borderRadius: "5px",
}));

export const CancelIcon = styled(ClearIcon)(() => ({
  cursor: "pointer",
  borderRadius: "50%",
  fontSize: "1rem",
  color: "white",
  backgroundColor: "red",
  position: "absolute",
  marginTop: "18px",
  marginLeft: "471px",
}));

export const uploadFrame = {
  width: "304px",
  height: "131px",
  marginLeft: 0,
  background: `url(${UploadFrame})`,
  backgroundSize: "cover",
  textAlign: "center",
  userSelect: "none",
  cursor: "pointer",
};

export const dndText = {
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "700",
  fontSize: "12px",
  lineHeight: "18px",
  letterSpacing: "0.2px",
  color: "#6C6B6B",
};

export const infoStyle = {
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "500",
  fontSize: "11px",
  lineHeight: "16px",
  letterSpacing: "0.2px",
  color: "#D2D2D2",
};

export const browseText = {
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "700",
  fontSize: "12px",
  lineHeight: "18px",
  letterSpacing: "0.2px",
  color: "#7E54F1",
};

export const iconSide = {
  paddingLeft: "34px",
};

export const textSide = {
  paddingLeft: 0,
};
