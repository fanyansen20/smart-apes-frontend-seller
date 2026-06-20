// React
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import useNotification from "../../../../../hooks/useNotification";

// Styles
import classes from "./FIleUpload.module.scss";

// Assets
import { ReactComponent as CameraIcon } from "../../../../../assets/icons/camera.svg";
import { ReactComponent as VideoIcon } from "../../../../../assets/icons/video.svg";

// Constant
import {
  ACCEPTED_PHOTO_TYPE,
  ACCEPTED_VIDEO_TYPE,
} from "../../constant/disputeItemConstant";

/**
 * @param {{
 * type: "photo" | "video"
 * maxFileSize: number
 * }}
 */
const FileUpload = ({ type = "photo", maxFileSize = 2097152, onChange }) => {
  const [_, sendNotification] = useNotification();
  const [selectedFile, setSelectedFile] = useState();
  const [preview, setPreview] = useState();
  const maxSizeInMb = Math.round(maxFileSize / 1048576);

  // Dropzone config
  const onDrop = useCallback((file) => {
    if (file.length === 0) {
      return sendNotification({
        msg: "Please upload valid file format",
        variant: "error",
      });
    }

    if (file[0].size > maxFileSize) {
      sendNotification({
        msg: "File size exceeds limit",
        variant: "error",
      });
    } else {
      setSelectedFile(file);
      onChange(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: type === "photo" ? ACCEPTED_PHOTO_TYPE : ACCEPTED_VIDEO_TYPE,
    onDrop,
    multiple: false,
  });

  const removeFile = () => {
    setSelectedFile();
    setPreview();
    onChange(null);
  };

  // Create file preview
  useEffect(() => {
    const objectUrl = selectedFile && URL.createObjectURL(selectedFile[0]);
    setPreview(objectUrl);

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  return (
    <div className={classes.uploadContainer}>
      {preview ? (
        <div onClick={removeFile} className={classes.previewFile}>
          {type === "photo" ? (
            <img src={preview} alt="order status" />
          ) : (
            <video src={preview} preload="metadata" />
          )}
        </div>
      ) : (
        <div {...getRootProps()} className={classes.uploadSection}>
          <div className={classes.icon}>
            {type === "photo" ? <CameraIcon /> : <VideoIcon />}
          </div>
          {isDragActive ? (
            <p>Drop here...</p>
          ) : (
            <p>
              Upload {type === "photo" ? "Photo" : "Video"} <br />
              Max. Size {maxSizeInMb}MB
            </p>
          )}
          <input {...getInputProps()} hidden type="file" />
        </div>
      )}
    </div>
  );
};

export default FileUpload;
