import { Grid } from "@mui/material";
import numeral from "numeral";
import React, { memo, useCallback } from "react";
import Label from "../../../components/input/LabelInput";
import { useDropzone } from "react-dropzone";
import Paper from "@mui/material/Paper";
import { styled } from "@mui/material/styles";
import { useSnackbar } from "notistack";
import Button from "@mui/material/Button";

const ImagesDropZoneContainer = styled(Paper)(({ theme }) => ({
  width: "34%",
  height: "30vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  cursor: "pointer",
  flexDirection: "column",
  margin: "1%",
  position: "relative",
  transition: theme.transitions.create([
    "border-color",
    "background-color",
    "box-shadow",
  ]),
}));

const DndText = styled("p")(() => ({
  fontFamily: "Poppins",
  fontWeight: 700,
  fontSize: 12,
  color: "#6C6B6B",
  paddingTop: 20,
}));

const FileLabel = styled("p")(() => ({
  fontFamily: "Poppins",
  fontWeight: 500,
  fontSize: 11,
  color: "#D2D2D2",
}));

const FileName = styled("p")(() => ({
  fontFamily: "Poppins",
  fontWeight: 500,
  fontSize: 16,
  paddingTop: 20,
  color: "#D2D2D2",
}));

const BrowseText = styled("p")(() => ({
  fontFamily: "Poppins",
  fontWeight: 700,
  fontSize: 12,
  color: "#7E54F1",
}));

const FileSizeText = styled("p")(() => ({
  fontFamily: "Poppins",
  fontWeight: 500,
  fontSize: 12,
  color: "#D2D2D2",
}));

const MaxFileSizeText = styled("p")(() => ({
  fontFamily: "Poppins",
  fontWeight: 600,
  fontSize: 8,
  color: "#D2D2D2",
}));

function UploadProducts(props) {
  const { productsFile } = props;
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const action = useCallback(
    (snackbarId) => (
      <>
        <Button
          sx={{ color: "white", textTransform: "none" }}
          size="small"
          onClick={() => {
            closeSnackbar(snackbarId);
          }}
        >
          Dismiss
        </Button>
      </>
    ),
    [closeSnackbar]
  );
  const onDrop = (acceptedFiles, fileRejections) => {
    if (fileRejections?.length > 0) {
      fileRejections.forEach(({ errors }, idx) => {
        if (idx === fileRejections.length - 1) {
          enqueueSnackbar(errors[0].message, {
            action,
            variant: "error",
            anchorOrigin: {
              vertical: "top",
              horizontal: "right",
            },
          });
        }
      });
    }
  };
  const { getRootProps, getInputProps, acceptedFiles, isDragActive } =
    useDropzone({
      onDrop,
      accept: ".txt",
      maxSize: 524288000,
      multiple: true,
    });
  const handleImageDropzone = !productsFile && { ...getRootProps() };
  return (
    <Grid container>
      <Grid item md="12">
        <Label value="*Upload your Product" />
        <ImagesDropZoneContainer
          variant="outlined"
          sx={{
            borderStyle: "dashed",
            borderColor: isDragActive ? "#7E54F1" : "#DBDBDB",
          }}
          {...handleImageDropzone}
        >
          {!(acceptedFiles.length > 0) && (
            <>
              <img src="../../assets/upload.png" alt="upload-products" />
              <DndText>Drag and Drop your File</DndText>
              <FileLabel>or</FileLabel>
              <BrowseText>Browse your file</BrowseText>
              <MaxFileSizeText>Max. Size 500MB</MaxFileSizeText>
              <input {...getInputProps()} />
            </>
          )}
          {acceptedFiles.length > 0 && (
            <>
              <img
                src="../../assets/file-txt.png"
                alt="uploaded-products"
                width={45}
              />
              <FileName>{acceptedFiles[0].name}</FileName>
              <FileSizeText>
                {numeral(acceptedFiles[0].size).format("0b")}
              </FileSizeText>
            </>
          )}
        </ImagesDropZoneContainer>
      </Grid>
    </Grid>
  );
}

export default memo(UploadProducts);
