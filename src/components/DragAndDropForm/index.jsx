import React, { memo } from "react";
import numeral from "numeral";
import { useDropzone } from "react-dropzone";
import { Grid, Stack, Typography } from "@mui/material";
import FormHelperText from "@mui/material/FormHelperText";
import LabelInput from "../input/LabelInput";
import {
  browseText,
  CancelIcon,
  dndText,
  iconSide,
  ImageItem,
  infoStyle,
  textSide,
  uploadFrame,
} from "./Style";
import UploadCircleIcon from "../../assets/images/UploadCircleIcon.svg";

function DragAndDropForm(props) {
  const {
    file,
    label,
    id,
    maxSize,
    onDrop,
    maxFiles,
    accept,
    onDelete,
    error,
    helperText,
  } = props;
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept,
    maxFiles,
    multiple: false,
  });
  const idValue = id || "CustomInput";
  const LabelElement = () =>
    label && <LabelInput htmlFor={idValue} value={label} />;

  return (
    <Stack direction="column">
      <LabelElement />
      {(!file || error) && (
        <Grid
          container
          sx={uploadFrame}
          alignItems="center"
          {...getRootProps()}
        >
          <Grid item md={3} sx={iconSide}>
            <img src={UploadCircleIcon} alt="upload-circle-icon" />
          </Grid>
          <Grid item md={9} sx={textSide}>
            <Typography sx={dndText}>Drag and Drop your File</Typography>
            <Typography sx={infoStyle}>or</Typography>
            <Typography sx={browseText}>Browse your file</Typography>
            {maxSize && (
              <Typography sx={infoStyle}>
                Max. Size {numeral(maxSize).format("0b")}
              </Typography>
            )}

            <input {...getInputProps()} />
          </Grid>
        </Grid>
      )}
      {file && !error && accept && accept["image/*"] && (
        <>
          <CancelIcon onClick={onDelete} />
          <ImageItem
            src={
              typeof file === "string" ? file : window.URL.createObjectURL(file)
            }
            alt={file?.name}
          />
        </>
      )}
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
}

export default memo(DragAndDropForm);
