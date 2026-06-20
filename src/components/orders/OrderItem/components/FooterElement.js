import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import { CircularProgress } from "@mui/material";
import { ReactComponent as ChatIcon } from "../../../../assets/icons/chat.svg";
import PrimaryButton from "../../../buttons/PrimaryButton";
import SecondaryButton from "../../../buttons/SecondaryButton/SecondaryButton";

const FooterElement = ({
  status,
  processingStatus,
  PROCESSING_STATE,
  // subStatus,
  action,
  openDropdown,
  isUsingShopFleet,
  isDownloadingLabel,
}) => {
  switch (status) {
    case "PENDING":
      return (
        <>
          <SecondaryButton
            onClick={openDropdown}
            sx={{ width: "2em" }}
            variant="outlined"
          >
            <MoreHorizIcon />
          </SecondaryButton>
          <SecondaryButton disabled variant="outlined" startIcon={<ChatIcon />}>
            Chat Buyer
          </SecondaryButton>
          <PrimaryButton onClick={action} variant="contained">
            Accept Order
          </PrimaryButton>
        </>
      );

    case "PROCESSING":
      return (
        <>
          <SecondaryButton
            onClick={openDropdown}
            sx={{ width: "2em" }}
            variant="outlined"
          >
            {isDownloadingLabel ? (
              <div style={{ paddingTop: "5px" }}>
                <CircularProgress size={16} />
              </div>
            ) : (
              <MoreHorizIcon />
            )}
          </SecondaryButton>
          <SecondaryButton disabled variant="outlined" startIcon={<ChatIcon />}>
            Chat Buyer
          </SecondaryButton>
          {PROCESSING_STATE[processingStatus]?.actionButton && (
            <PrimaryButton onClick={action} variant="contained">
              {PROCESSING_STATE[processingStatus]?.actionButton}
            </PrimaryButton>
          )}
        </>
      );

    case "DELIVERING":
      return (
        <>
          <SecondaryButton
            onClick={openDropdown}
            sx={{ width: "2em" }}
            variant="outlined"
          >
            {isDownloadingLabel ? (
              <div style={{ paddingTop: "5px" }}>
                <CircularProgress size={16} />
              </div>
            ) : (
              <MoreHorizIcon />
            )}
          </SecondaryButton>
          <SecondaryButton disabled variant="outlined" startIcon={<ChatIcon />}>
            Chat Buyer
          </SecondaryButton>
          {isUsingShopFleet ? (
            <PrimaryButton onClick={action} variant="contained">
              Complete Order
            </PrimaryButton>
          ) : null}
        </>
      );

    default:
      return (
        <>
          <SecondaryButton
            onClick={openDropdown}
            sx={{ width: "2em" }}
            variant="outlined"
          >
            <MoreHorizIcon />
          </SecondaryButton>
          <SecondaryButton disabled variant="outlined" startIcon={<ChatIcon />}>
            Chat Buyer
          </SecondaryButton>
        </>
      );
  }
};

export default FooterElement;
