import { styled, Typography } from "@mui/material";

const paragraphStyles = (
  fontSize,
  lineHeight,
  marginTop,
  fontWeight = 600
) => ({
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight,
  fontSize,
  lineHeight,
  color: "#475467",
  marginTop,
  textAlign: "justify",
});

export const SubTitle = styled(Typography)(() => ({
  ...paragraphStyles("16px", "18px", 10),
}));

export const ListInfo = styled(Typography)(() => ({
  ...paragraphStyles("14px", "18px", 10),
}));
