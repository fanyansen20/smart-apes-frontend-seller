import React, { memo } from "react";
import { useDropzone } from "react-dropzone";
import ClearIcon from "@mui/icons-material/Clear";
import FileCopy from "@mui/icons-material/AddAPhoto";
import Paper from "@mui/material/Paper";
import { styled } from "@mui/material/styles";
import FormHelperText from "@mui/material/FormHelperText";
import { Stack } from "@mui/material";

// Styles
const ImagesDropZoneContainer = styled(Paper)(({ error }) => ({
  borderColor: error ? "#d32f2f" : "#DBDBDB",
  width: "100%",
  height: "17vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  cursor: "pointer",
  flexDirection: "column",
  margin: "1%",
  position: "relative",
}));

const CancelIcon = styled(ClearIcon)(() => ({
  cursor: "pointer",
  borderRadius: "50%",
  fontSize: "1rem",
  color: "white",
  backgroundColor: "red",
  position: "absolute",
  top: "-7px",
  right: "-7px",
}));

const ImageItem = styled("img")(() => ({
  objectFit: "contain",
  width: "100%",
  height: "100%",
}));

const PicText = styled("p")(({ error }) => ({
  fontFamily: "Poppins",
  fontSize: 12,
  fontWeight: 600,
  color: error ? "#d32f2f" : "#C5C5C5",
}));

const ImageDropzone = (props) => {
  const {
    imageIndex,
    image,
    onDelete,
    onDrop,
    totalImages,
    maxFiles,
    maxSize,
    error,
    helperText,
    sxContainer,
    infoText,
    accept,
  } = props;
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: accept || {
      "image/*": [".png", ".jpg"],
    },
    maxSize,
    multiple: true,
    maxFiles,
  });
  const isActive = totalImages === imageIndex;
  const isValidImage =
    (typeof image === "string" && image?.length > 0) ||
    image?.type?.includes("image");

  const handleImageDropzone = (!isValidImage || (isValidImage && error)) && {
    ...getRootProps(),
  };
  return (
    <Stack sx={{ ...sxContainer }}>
      <ImagesDropZoneContainer
        variant="outlined"
        isActive={isActive}
        sx={{
          borderStyle: (!!isValidImage && "solid") || "dashed",
        }}
        error={error}
        {...handleImageDropzone}
      >
        {!isValidImage && (
          <>
            <input {...getInputProps()} />
            <FileCopy color="action" sx={{ paddingBottom: "9px" }} />
            <PicText>{infoText && infoText(imageIndex)}</PicText>
            <PicText>Max. 2MB</PicText>
          </>
        )}
        {isValidImage && (
          <>
            <CancelIcon onClick={() => onDelete(imageIndex)} />
            <ImageItem
              src={
                typeof image === "string"
                  ? image
                  : window.URL.createObjectURL(image)
              }
              alt={image?.name}
            />
          </>
        )}
      </ImagesDropZoneContainer>
      {error && helperText && (
        <FormHelperText
          sx={{ marginLeft: 1, fontSize: 13 }}
          error={Boolean(error)}
        >
          {helperText}
        </FormHelperText>
      )}
    </Stack>
  );
};
export default memo(ImageDropzone);
