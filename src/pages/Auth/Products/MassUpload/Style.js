export const buttonTextStyles = {
  fontSize: "10px",
  fontFamily: ['"Poppins"', "Roboto"].join(","),
  fontWeight: "700",
  textTransform: "none",
};

export const buttonStyles = {
  ...buttonTextStyles,
  borderRadius: "5px",
  "&:disabled": {
    backgroundColor: "#E7E7E7",
  },
};

export const resetTextBtn = {
  ...buttonStyles,
  color: "#7E54F1",
  "&:hover": {
    backgroundColor: "transparent",
  },
};

export const loadingButton = {
  "&.MuiLoadingButton-loading": {
    color: "white",
    "& h6": {
      marginLeft: "24px",
    },
  },
};

export const outlinedStylesBtn = {
  color: "#7E54F1",
  backgroundColor: "#FFFFFF",
  border: "1px solid rgba(126, 84, 241, 0.7)",
  "&:hover": {
    backgroundColor: "#FFFFFF",
  },
};

export const downloadTemplateBtn = {
  color: "#FFF",
  backgroundColor: "#7E54F1",
  border: "1px solid rgba(126, 84, 241, 0.7)",
  "&:hover": {
    backgroundColor: "#7E54F1",
  },
  ...buttonStyles,
  ...loadingButton,
};

export const downloadCategoryCodeListBtn = {
  ...outlinedStylesBtn,
  ...buttonStyles,
  ...loadingButton,
};

export const downloadErrorExcelFileBtn = {
  ...outlinedStylesBtn,
  ...buttonStyles,
  ...loadingButton,
};

export const historySectionStyles = {
  padding: "17px 21px",
  display: "flex",
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "600",
};

export const historySectionDesc = {
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: "400",
  fontSize: "12px",
  lineHeight: "20px",
  color: "#475467",
  marginBottom: "20px",
};

export const historyUploadTable = {
  tableLayout: "fixed",
};

export const historyTablePaper = {
  border: "1px solid #e0e0e0",
  boxShadow: "none",
};

export const historyTablePagination = {
  "& .MuiToolbar-root": {
    "& .MuiTablePagination-selectLabel": {
      marginTop: "0 !important",
    },
  },
};

export const chosenLabelText = {
  fontSize: "12px",
  fontFamily: "Poppins",
  fontStyle: "normal",
  fontWeight: 400,
  lineHeight: "20px",
};

export const historyTableHead = {};

export const massUploadStyles = {
  buttonStyles,
  resetTextBtn,
  loadingButton,
  downloadTemplateBtn,
  downloadCategoryCodeListBtn,
  historySectionStyles,
  historySectionDesc,
  historyUploadTable,
  historyTablePaper,
  downloadErrorExcelFileBtn,
  historyTablePagination,
  chosenLabelText,
};
