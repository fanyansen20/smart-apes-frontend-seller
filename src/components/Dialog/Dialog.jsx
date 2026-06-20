import React, { memo } from "react";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import Divider from "@mui/material/Divider";
import { DialogActions, Typography } from "@mui/material";
import "./style.scss";

function SmartapesDialog({
  title,
  titleProps,
  children,
  disableDivider,
  imgTopLeftPosition,
  imgTopLeftPositionProps,
  renderActions,
  ...dialogProps
}) {
  return (
    <Dialog
      {...dialogProps}
      className={`${dialogProps?.className ?? ""} dialog-container`}
      aria-labelledby="customized-dialog-title"
    >
      <DialogTitle id="customized-dialog-title">
        {imgTopLeftPosition && (
          <img {...(imgTopLeftPositionProps || {})} src={imgTopLeftPosition} />
        )}
        <Typography {...(titleProps || {})}>{title}</Typography>
        {dialogProps.onClose ? (
          <IconButton
            aria-label="close"
            onClick={dialogProps.onClose}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        ) : null}
      </DialogTitle>
      {!disableDivider && <Divider variant="middle" />}
      <DialogContent className="dialog-content">{children}</DialogContent>
      {renderActions && <DialogActions>{renderActions()}</DialogActions>}
    </Dialog>
  );
}

export default memo(SmartapesDialog);
