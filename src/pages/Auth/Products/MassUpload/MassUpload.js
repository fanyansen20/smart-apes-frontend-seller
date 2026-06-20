// React
import React, { useState, useEffect, useCallback } from "react";
import moment from "moment";
import axios from "axios";
import { axiosInstance } from "../../../../config/api";
import { useDropzone } from "react-dropzone";
import { useSelector, useDispatch } from "react-redux";
import TablePagination from "@mui/material/TablePagination";

// MUI
import {
  Grid,
  Divider,
  Button,
  Box,
  CircularProgress,
  Stack,
  Paper,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LoadingButton from "@mui/lab/LoadingButton";
import SelectInput from "../../../../components/Select";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import CloseIcon from "@mui/icons-material/Close";
import LoadingAnimation from "../../../../components/LoadingAnimation";
import SystemUpdateAltIcon from "@mui/icons-material/SystemUpdateAlt";

// Styles
import classes from "./MassUpload.module.scss";
import { ReactComponent as MassUploadIcon } from "../../../../assets/icons/mass-upload-icon.svg";
import FileUploadIcon from "../../../../assets/images/file-upload.png";
import { massUploadStyles, buttonTextStyles } from "./Style";
import {
  fetchMassUploadHistoryErrorFile,
  resetData as resetDataMassUploadHistoryErrorFile,
  resetStatus as resetStatusMassUploadHistoryErrorFile,
} from "../../../../store/getMassUploadHistoryErrorFile/getMassUploadHistoryErrorFileSlice";
import {
  fetchMassUploadHistory,
  resetData as resetDataMassUploadHistory,
  resetStatus as resetStatusMassUploadHistory,
} from "../../../../store/getMassUploadHistory/getMassUploadHistorySlice";
import { useSnackbar } from "notistack";
import { downloadFileFromUrl } from "../../../../utils";
import LinearProgressBar from "../../../../components/LinearProgressBar";
import {
  fetchProductsTemplateByCategoryIds,
  resetStatus as resetStatusProductsTemplateByCategoryIds,
} from "../../../../store/getProductsTemplateByCategoryIds/getProductsTemplateByCategoryIdsSlice";

// Component Data
const MAX_SELECTED = 9;
const LOADING_STATUSES = ["PROCESSING", "CHECKING", "UPLOADING"];

const MassUpload = () => {
  const dispatch = useDispatch();
  const [page, setPage] = useState(0);
  const { enqueueSnackbar } = useSnackbar();
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [_isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [progress, setProgress] = useState(1);
  const [fileUpload, setFileUpload] = useState();
  const [selectedCategoryLabel, setSelectedCategoryLabel] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState([]);
  const [resetDropdown, setResetDropdown] = useState(false);
  const {
    data: dataMassUploadHistory,
    total_results: totalResultsMassUploadHistory,
    error: errorMassUploadHistory,
    status: statusMassUploadHistory,
  } = useSelector((state) => state.getMassUploadHistory);
  const {
    loading: loadingMassUploadHistoryErrorFile,
    error: errorFileMassUploadHistoryError,
  } = useSelector((state) => state.getMassUploadHistoryErrorFile);
  const {
    data: fileTemplateByCategoryIds,
    categoryLabel: categoryLabelState,
    fileName: fileNameTemplateByCategoryIds,
    loading: loadingTemplateByCategoryIds,
    error: errorTemplateByCategoryIds,
  } = useSelector((state) => state.getProductsTemplateByCategoryIds);

  const [massUploadHistoryResult, setMassUploadHistoryResult] = useState([]);
  const [isCheckingMassUpload, setIsCheckingMassUpload] = useState(false);

  const productCategory = useSelector((state) => state.productCategory.data);

  // Create cancel token
  const CancelToken = axios.CancelToken;
  const source = CancelToken.source();

  const showErrorAPIMsg = useCallback(
    (errorMsg) => {
      enqueueSnackbar(errorMsg, {
        autoHideDuration: 3000,
        variant: "error",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
    },
    [enqueueSnackbar]
  );

  const executeFetchMassUploadHistory = useCallback(() => {
    dispatch(fetchMassUploadHistory({ page, limit: rowsPerPage })).then(
      (res) => {
        const statusUpload = res?.payload?.results?.map((item) => item.status);
        setMassUploadHistoryResult([...res.payload.results]);

        for (const itemStatusUpload of statusUpload) {
          if (LOADING_STATUSES.includes(itemStatusUpload)) {
            setIsCheckingMassUpload(true);
            break;
          }
        }
      }
    );
  }, [dispatch, page, rowsPerPage]);

  useEffect(() => {
    executeFetchMassUploadHistory();
  }, [executeFetchMassUploadHistory]);

  useEffect(() => {
    const intervalFetch = setInterval(() => {
      // Execute your function here
      if (massUploadHistoryResult.length > 0 && isCheckingMassUpload) {
        dispatch(fetchMassUploadHistory({ page, limit: rowsPerPage })).then(
          (res) => {
            const statusUpload = res?.payload?.results?.map(
              (item) => item.status
            );

            if (
              statusUpload.every(
                (itemStatusUpload) =>
                  !LOADING_STATUSES.includes(itemStatusUpload)
              )
            ) {
              setIsCheckingMassUpload(false);
            }
          }
        );
      }
    }, 5000);

    return () => clearInterval(intervalFetch);
  }, [
    dispatch,
    page,
    rowsPerPage,
    massUploadHistoryResult,
    isCheckingMassUpload,
  ]);

  useEffect(() => {
    dispatch(resetDataMassUploadHistory());
    dispatch(resetStatusMassUploadHistory());
    dispatch(resetDataMassUploadHistoryErrorFile());
    dispatch(resetStatusMassUploadHistoryErrorFile());
  }, [dispatch]);

  useEffect(() => {
    if (errorMassUploadHistory && progress > 1) {
      showErrorAPIMsg(errorMassUploadHistory);
    }
  }, [errorMassUploadHistory, showErrorAPIMsg, progress]);

  useEffect(() => {
    if (errorFileMassUploadHistoryError) {
      showErrorAPIMsg(errorFileMassUploadHistoryError);
    }
  }, [errorFileMassUploadHistoryError, showErrorAPIMsg]);

  if (errorTemplateByCategoryIds) {
    showErrorAPIMsg(errorTemplateByCategoryIds);
    dispatch(resetStatusProductsTemplateByCategoryIds());
  }

  // Handle upload file
  const handleUpload = async (acceptedFiles) => {
    try {
      setIsLoading(true);
      setIsError(false);
      setFileUpload(acceptedFiles);

      // Create formdata
      const formData = new FormData();
      formData.set("excel", acceptedFiles[0]);
      // formData.set("user", "user_id");

      // Set axios config
      const config = {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        cancelToken: source.token,
        onUploadProgress: (progressEvent) => {
          let percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        },
      };

      await axiosInstance.post(
        "/products/mass-upload/template",
        formData,
        config
      );
      enqueueSnackbar("Success Add New Products", {
        autoHideDuration: 3500,
        variant: "success",
        anchorOrigin: {
          vertical: "top",
          horizontal: "right",
        },
      });
      executeFetchMassUploadHistory();
    } catch (error) {
      dispatch(fetchMassUploadHistory());
      setIsError(true);
      showErrorAPIMsg(error?.response?.data?.message || error?.message);
    }
  };

  // Handle cancle upload file
  // const handleCancelUpload = () => {
  //   source.cancel("Upload file canceled");
  //   setIsLoading(false);
  //   setFileUpload();
  // };

  const downloadTemplateByCategoryIds = () => {
    if (selectedCategoryLabel.join(",") === categoryLabelState) {
      downloadFileFromUrl(
        fileTemplateByCategoryIds,
        fileNameTemplateByCategoryIds
      );
    } else {
      dispatch(
        fetchProductsTemplateByCategoryIds({
          category_ids: selectedCategoryId.join(","),
          selectedCategoryLabel: selectedCategoryLabel.join(","),
        })
      );
    }
  };
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: handleUpload,
    multiple: false,
  });

  const onChangeProductCategory = (e) => {
    setSelectedCategoryId(e.target.value);
    setSelectedCategoryLabel(e.target.label);
  };

  const downloadErrorExcelFileClick = (history_id, fileDate) => {
    dispatch(fetchMassUploadHistoryErrorFile({ history_id, fileDate }));
  };

  const DownloadErrorExcelFileBtn = ({ history_id, fileDate }) => (
    <LoadingButton
      variant="outlined"
      loadiong={loadingMassUploadHistoryErrorFile === "loading"}
      loadingPosition="start"
      sx={massUploadStyles.downloadErrorExcelFileBtn}
      onClick={() => downloadErrorExcelFileClick(history_id, fileDate)}
    >
      <Typography variant="subtitle2" sx={buttonTextStyles}>
        Download
      </Typography>
    </LoadingButton>
  );

  const handleChangePage = (_event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const clearAllCategory = () => {
    setSelectedCategoryId([]);
    setSelectedCategoryLabel([]);
    setResetDropdown(true);
  };

  const handleDeleteCategory = (deleteIdx) => {
    setSelectedCategoryLabel(
      selectedCategoryLabel.filter((_label, idx) => idx !== deleteIdx)
    );
    setSelectedCategoryId(
      selectedCategoryId.filter((_value, idx) => idx !== deleteIdx)
    );
  };

  return (
    <Grid container className={classes.content}>
      <Grid item xs={12} md={12}>
        <p className={classes.title}>Mass Upload Products</p>
      </Grid>
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <div className={classes.templateContainer}>
            <Stack
              direction="column"
              spacing={1}
              className={classes.tabContent}
            >
              <p>Download Template</p>
              <p>
                You have to choose the Specific Category until Level 3 Category
                then template can be download
              </p>

              <SelectInput
                nestedMenu
                multipleSelectNested
                reset={resetDropdown}
                stopReset={() => setResetDropdown(false)}
                maxSelected={MAX_SELECTED}
                name="product_category"
                placeholder="Select your Category"
                itemValues={productCategory}
                multipleValue={selectedCategoryId}
                multipleLabel={selectedCategoryLabel}
                onChange={onChangeProductCategory}
              />

              {selectedCategoryLabel.length > 0 && (
                <>
                  <Stack
                    sx={{ flexWrap: "wrap" }}
                    direction="row"
                    rowGap={1}
                    columnGap={1}
                  >
                    {selectedCategoryLabel.map((label, idx) => (
                      <Chip
                        key={idx}
                        sx={{
                          backgroundColor: "#7E54F1",
                          "& .MuiChip-deleteIcon": {
                            margin: "0 10px 0 -6px",
                          },
                        }}
                        color="secondary"
                        label={label}
                        onDelete={() => handleDeleteCategory(idx)}
                        deleteIcon={
                          <CloseIcon
                            sx={{
                              width: "13px",
                              height: "13px",
                            }}
                            size="small"
                          />
                        }
                      />
                    ))}
                    <Button
                      variant="text"
                      sx={massUploadStyles.resetTextBtn}
                      onClick={clearAllCategory}
                      disableRipple
                    >
                      Clear All
                    </Button>
                  </Stack>
                  <Typography sx={massUploadStyles.chosenLabelText}>
                    {"Category Chosen : "}
                    <b>
                      {selectedCategoryLabel.length}/{MAX_SELECTED}
                    </b>
                  </Typography>
                </>
              )}

              <Stack direction="row" columnGap={1}>
                <LoadingButton
                  variant="outlined"
                  loading={loadingTemplateByCategoryIds}
                  loadingPosition="start"
                  startIcon={
                    <SystemUpdateAltIcon
                      sx={{
                        width: "13px",
                        height: "13px",
                      }}
                    />
                  }
                  sx={massUploadStyles.downloadTemplateBtn}
                  onClick={downloadTemplateByCategoryIds}
                  disabled={selectedCategoryLabel?.length === 0}
                >
                  Download Template
                </LoadingButton>
              </Stack>
            </Stack>
          </div>
        </Grid>
        <Grid item xs={12} md={5}>
          <div className={classes.uploadContainer}>
            <p>Upload Products</p>
            <Divider className={classes.divider} />
            {isCheckingMassUpload && fileUpload ? (
              <div>
                <Box className={classes.uploadComponent}>
                  <div className={classes.iconContainerLoading}>
                    <img
                      className={classes.fileUploadIcon}
                      src={FileUploadIcon}
                      alt="File upload"
                    />
                    <CircularProgress
                      variant="determinate"
                      value={progress}
                      thickness={1.5}
                      size={75}
                      sx={{
                        color: isError ? "#FF0000" : "#0EE149",
                        position: "absolute",
                        top: -12,
                        left: -12,
                        zIndex: 500,
                      }}
                    />
                  </div>
                  <p>
                    {fileUpload?.[0]?.name}{" "}
                    <span className={classes.fileSize}>
                      ({(fileUpload?.[0]?.size / 1048576).toFixed(3)}MB)
                    </span>
                  </p>
                  {/* <p className={classes.uploadInstruction}>
                    {isError ? 0 : progress}% completed
                  </p> */}
                  {isError && (
                    <p className={classes.uploadInstruction}>
                      <span className={classes.isError}>
                        Upload failed. Please retry upload.
                      </span>
                    </p>
                  )}
                  {/* <Button
                    variant="outlined"
                    onClick={handleCancelUpload}
                    sx={{
                      marginTop: "3em",
                      fontSize: "10px",
                      fontFamily: ['"Poppins"', "Roboto"].join(","),
                      fontWeight: "700",
                      color: "#7E54F1",
                      backgroundColor: "#F1ECFF",
                      textTransform: "none",
                      borderRadius: "5px",
                      borderColor: "#7E54F1",
                      "&:hover": {
                        backgroundColor: "#F1ECFF",
                      },
                    }}
                  >
                    {isError ? "Retry" : "Cancel"}
                  </Button> */}
                </Box>
              </div>
            ) : (
              <div>
                <Box className={classes.uploadComponent} {...getRootProps()}>
                  <div className={classes.iconContainer}>
                    <MassUploadIcon />
                  </div>
                  <p>Upload Products</p>
                  <p className={classes.uploadInstruction}>
                    Choose the .csv file that you already insert the products
                    there. Max. 10.000 products in this file
                  </p>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    component="label"
                    sx={{
                      marginTop: "3em",
                      fontSize: "10px",
                      fontFamily: ['"Poppins"', "Roboto"].join(","),
                      fontWeight: "700",
                      color: "#FFF",
                      backgroundColor: "#7E54F1",
                      textTransform: "none",
                      borderRadius: "5px",
                      "&:hover": {
                        backgroundColor: "#7E54F1",
                      },
                    }}
                  >
                    Browse File
                  </Button>
                  <input {...getInputProps()} hidden type="file" />
                </Box>
              </div>
            )}
          </div>
        </Grid>
        <Grid item xs={12} md={12}>
          <Paper sx={massUploadStyles.historySectionStyles} variant="outlined">
            <Stack direction="column">
              <Typography variant="span" gutterBottom>
                Mass Upload History
              </Typography>
              <Typography
                variant="subtitle1"
                sx={massUploadStyles.historySectionDesc}
                gutterBottom
              >
                All of the Mass Upload History will be deleted after 30 days
              </Typography>
              <TableContainer
                sx={massUploadStyles.historyTablePaper}
                component={Paper}
              >
                <Table
                  sx={massUploadStyles.historyUploadTable}
                  aria-label="simple table"
                >
                  {statusMassUploadHistory === "loading" &&
                    dataMassUploadHistory.length === 0 && (
                      <caption>
                        <Stack sx={{ alignItems: "center" }}>
                          <LoadingAnimation size={40} thickness={4} />
                        </Stack>
                      </caption>
                    )}
                  {dataMassUploadHistory.length === 0 && (
                    <caption>
                      <center>Data is not available</center>
                    </caption>
                  )}
                  <TableHead>
                    <TableRow>
                      <TableCell width="35%">Filename</TableCell>
                      <TableCell width="20%" align="center">
                        Date and Time
                      </TableCell>
                      <TableCell width="20%" align="center">
                        Products
                      </TableCell>
                      <TableCell width="15%" align="center">
                        Status
                      </TableCell>
                      <TableCell width="10%" align="center">
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {dataMassUploadHistory.length > 0 &&
                      dataMassUploadHistory.map((data, idx) => (
                        <TableRow
                          key={idx}
                          sx={{
                            "&:last-child td, &:last-child th": { border: 0 },
                          }}
                        >
                          <TableCell component="th" scope="row">
                            {data.file_name}
                          </TableCell>
                          <TableCell align="center">
                            {moment(data.upload_date).format(
                              "DD-MM-YYYY HH:mm"
                            )}
                          </TableCell>
                          <TableCell align="center">
                            {data.total_product_success || 0}/
                            {data.total_product}
                          </TableCell>
                          <TableCell align="center">
                            {data?.percentage < 100 ? (
                              <LinearProgressBar
                                sx={{ borderRadius: 10, height: "8px" }}
                                color="secondary"
                                value={data?.percentage}
                              />
                            ) : (
                              data?.status
                            )}
                          </TableCell>
                          <TableCell align="center">
                            {data.has_error_excel ? (
                              <DownloadErrorExcelFileBtn
                                history_id={data.id}
                                fileDate={moment(data.upload_date).format(
                                  "YYYY-MM-DD"
                                )}
                              />
                            ) : (
                              "-"
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <TablePagination
                sx={massUploadStyles.historyTablePagination}
                rowsPerPageOptions={[5, 10, 25, 50]}
                component="div"
                count={totalResultsMassUploadHistory}
                page={page}
                onPageChange={handleChangePage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default MassUpload;
