// React
import React, { memo, useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import { Controller, useFormContext } from "react-hook-form";

// MUI Components
import {
  Grid,
  styled,
  Paper,
  Card,
  CardContent,
  Stack,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Tooltip,
  IconButton,
} from "@mui/material";

// Components
import SwitchInput from "../../../components/Switch";
import Label from "../../../components/input/LabelInput";
import LabelInput from "../../../components/input/LabelInput";
import TextField from "../../../components/input/TextField";
import InputTags from "../../../components/InputTags";
import PrimaryButton from "../../../components/buttons/PrimaryButton";
import ImageDropzone from "../../../components/UploadImage";

// MUI Icons
import CloseIcon from "@mui/icons-material/Close";

// Services
import { createData, generateVariantList } from "../services";

// Utils
import {
  getDiscountPriceWarningMsg,
  getDiscountStatusWarningMsg,
  getPriceWarningMsg,
} from "../../../utils/productForm";
import useNotification from "../../../hooks/useNotification";

const requiredLabel = (label) => (
  <Typography
    sx={{
      color: "#F04B4B",
      flexDirection: "row",
      display: "flex",
      lineHeight: 0,
    }}
  >
    *
    <Typography
      color="black"
      sx={{
        flexDirection: "row",
        display: "flex",
        fontSize: 14,
        lineHeight: 0,
      }}
    >
      {label}
    </Typography>
  </Typography>
);

const header = [
  requiredLabel("Price"),
  requiredLabel("Stock"),
  "Discount",
  "SKU Code",
];

const ErrorSpace = styled("div")(() => ({
  margin: 23,
}));

const TableContainerStyled = styled(TableContainer)(() => ({
  borderRadius: 5,
  padding: "0 20px",
  width: "auto",
}));

const TableContainerVariant = styled(TableContainer)(() => ({
  borderRadius: 5,
  width: "auto",
  "& .MuiTableCell-root": {
    borderLeft: "1px solid rgba(224, 224, 224, 1)",
  },
}));

const TableCellFirst = styled(TableCell)(() => ({
  borderLeft: "0 !important",
}));

const TableStyled = styled(Table)(() => ({
  borderCollapse: "inherit",
}));

const TableCellStyled = styled(TableCell)(() => ({
  padding: "16px 0px",
  borderBottom: "2px dashed #EAEAEA",
  verticalAlign: "baseline",
}));

function AddVariant(props) {
  const {
    formState: { errors },
    setValue,
    getValues,
    control,
    watch,
  } = useFormContext();
  const { productAction, productId } = useParams();
  const { removeAddVariant, data, setData, selectItemsLabel } = props;
  const { rowsVariant, variantList, variant_details } = getValues();
  const { defaultMinOrder } = data;
  const { data: dataProductById } = useSelector(
    (state) => state.getProductById
  );

  const [variant1, setVariant1] = useState(rowsVariant[0]);
  const [variant2, setVariant2] = useState(rowsVariant[1]);
  const [allPrice, setAllPrice] = useState(null);
  const [allStock, setAllStock] = useState(null);
  const [allSKU, setAllSKU] = useState(null);
  const [minOrder, setMinOrder] = useState(
    variantList[0]?.details[0]?.min_order || defaultMinOrder
  );
  const [_msg, sendNotification] = useNotification();

  const onBlur = ({ e, idx, row }) => {
    const currentRowVariant = [...rowsVariant];
    const { value, name } = e.target;

    currentRowVariant.splice(idx, 1, {
      ...row,
      [name]: value,
    });

    setValue("rowsVariant", currentRowVariant, { shouldValidate: true });
  };

  const onBlurTags = ({ value, idx, row }) => {
    const currentRowVariant = [...rowsVariant];

    currentRowVariant.splice(idx, 1, {
      ...row,
      variantValue: [...value],
    });

    setValue("rowsVariant", currentRowVariant, { shouldValidate: true });
    setValue(
      "variantList",
      generateVariantList(currentRowVariant, variantList),
      { shouldValidate: true }
    );
    setValue(
      "patchValues.variantList",
      generateVariantList(currentRowVariant, variantList),
      { shouldValidate: true }
    );
  };

  const applyToAll = () => {
    const changedAllValue = variantList.map((item) => ({
      ...item,
      details: [
        ...item.details.map((v) => ({
          ...v,
          base_price: allPrice || v.base_price,
          stock: allStock || v.stock,
          product_availability: "LIMITED",
          sku: allSKU || v.sku,
        })),
      ],
    }));

    setValue("variantList", changedAllValue, { shouldValidate: true });
    if (productId && productAction === "edit") {
      setValue("patchValues.variantList", changedAllValue);
    }
  };

  const handleBlur = (e) => {
    const currentTarget = e.currentTarget;

    // Check the newly focused element in the next tick of the event loop
    setTimeout(() => {
      // Check if the new activeElement is a child of the original container
      if (
        !currentTarget.contains(document.activeElement) &&
        !selectItemsLabel.includes(document.activeElement.getAttribute("name"))
      ) {
        // You can invoke a callback or add custom logic here
        setData("allVariantData", {
          rowsVariant,
          variantList,
          minOrder,
        });
      }
    }, 0);
  };

  const onChangeCell = (value, idx, keyDetail, detailIdx) => {
    setValue(`variantList.${idx}.details.${detailIdx}.${keyDetail}`, value, {
      shouldValidate: true,
    });
    if (productId && productAction === "edit") {
      setValue(
        `patchValues.variantList.${idx}.details.${detailIdx}.${keyDetail}`,
        value
      );
    }
  };

  const onDrop = (acceptedFiles, fileRejections, picIdx) => {
    const { firstVariant } = variantList[picIdx];
    // Set an error toaster if uploaded images exceed maximum
    if (fileRejections?.length > 1) {
      sendNotification({
        msg: "Too many files. Maximum is one only",
        variant: "error",
      });

      return 0;
    }

    const listFilesType =
      fileRejections?.length > 0 &&
      fileRejections
        ?.map((rejectedFile) =>
          rejectedFile?.errors?.map((fileError) => fileError?.code)
        )
        ?.flat();

    // Set an error toaster if there is invalid format file
    if (listFilesType && listFilesType?.includes("file-invalid-type")) {
      sendNotification({
        msg: "File type must be an image",
        variant: "error",
      });

      return 0;
    }
    const getNewImageFile = () => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        const nameSplit = acceptedFiles[0]?.name?.split(".");
        const newImage = new File(
          acceptedFiles,
          `${firstVariant}.${nameSplit[nameSplit.length - 1]}`,
          { type: acceptedFiles[0]?.type }
        );

        return newImage;
      }

      return null;
    };
    const currentVariantListData = [...variantList];
    const removedImage = !getNewImageFile()
      ? {
          image_url: "",
          image_url_500: "",
          image_url_700: "",
        }
      : {};

    currentVariantListData.splice(picIdx, 1, {
      ...variantList[picIdx],
      productVariantImg: getNewImageFile(),
      details: variantList?.[picIdx]?.details?.map((detail) => ({
        ...detail,
        ...removedImage,
      })),
    });

    setValue("variantList", currentVariantListData, { shouldValidate: true });
    if (productId && productAction === "edit") {
      setValue("patchValues.variantList", currentVariantListData);
    }
  };

  const setMinOrderVariants = (e) => {
    const changedAllValue = variantList.map((item) => ({
      ...item,
      details: [
        ...item.details.map((v) => ({
          ...v,
          min_order: e.target.value,
        })),
      ],
    }));

    setMinOrder(e.target.value);
    setValue("variantList", changedAllValue, { shouldValidate: true });
    if (productId && productAction === "edit") {
      setValue("patchValues.variantList", changedAllValue);
    }
  };

  const removeVariantClick = (rowVariantIdx) => {
    if (rowsVariant.length === 1) {
      const firstVariantDetails = variant_details[0];
      delete firstVariantDetails.variant_combo;
      delete firstVariantDetails.id;
      delete firstVariantDetails._id;
      setValue("variantList", [], { shouldValidate: true });
      setValue("variant_details", [firstVariantDetails]);
      setValue("rowsVariant", []);
      if (productId && productAction === "edit") {
        setValue("patchValues.variantList", []);
      }
      removeAddVariant();
    } else {
      const currentRowsVariantData = rowsVariant
        ?.filter((_data, index) => index !== rowVariantIdx)
        ?.map((data, index) => ({ ...data, label: `Variant ${index + 1}` }));
      const changedVariantList = generateVariantList(
        currentRowsVariantData,
        variantList
      );

      setValue("variantList", changedVariantList, { shouldValidate: true });
      setValue("rowsVariant", currentRowsVariantData);
      if (productId && productAction === "edit") {
        setValue("patchValues.variantList", changedVariantList);
      }
    }
  };

  const variantTypeChange = (e, idx) => {
    if (idx === 0) {
      setVariant1({ ...variant1, variantType: e?.target?.value });
    }

    if (idx === 1) {
      setVariant2({ ...variant2, variantType: e?.target?.value });
    }
    setValue(`rowsVariant.${idx}.variantType`, e.target.value, {
      shouldValidate: true,
    });
  };

  const getFinalPriceValue = ({ idx, detailIdx, key, status }) =>
    status === "INACTIVE"
      ? 0.01
      : watch(`variantList.${idx}.details.${detailIdx}.${key}.final_price`);

  const tooltipPriceProps = {
    arrow: true,
    PopperProps: {
      sx: {
        display: dataProductById?.has_active_bundle ? "block" : "none",
        marginBottom: "-30px !important",
      },
    },
  };

  return (
    <Grid container rowSpacing={3} tabIndex={1} onBlur={handleBlur}>
      <Grid item md="12">
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <>
              <Label htmlFor="productStatus" value="*Product Status" />
              <Stack direction="row" spacing={2} alignItems="center">
                <SwitchInput
                  {...field}
                  onChange={(e) => {
                    const customEvent = {
                      target: {
                        value:
                          e.target.value === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                      },
                    };

                    field.onChange(customEvent);
                    if (productId && productAction === "edit") {
                      setValue("patchValues.status", customEvent.target.value);
                    }
                  }}
                  checked={field.value === "ACTIVE"}
                />
                <Typography fontFamily={"Poppins"}>
                  <b>{field.value === "ACTIVE" ? "Active" : "Inactive"}</b>
                </Typography>
              </Stack>
            </>
          )}
        />
      </Grid>
      <Grid item md="12">
        <TableContainerStyled component={Paper} variant="outlined">
          <TableStyled aria-label="simple table">
            <TableBody>
              {rowsVariant.map((row, idx) => (
                <TableRow
                  key={row.label}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCellStyled width="10%">
                    <LabelInput value={row.label} />
                  </TableCellStyled>
                  <TableCellStyled width="39%">
                    <TextField
                      sx={{ width: "95%" }}
                      name="variantType"
                      onChange={(e) => variantTypeChange(e, idx)}
                      value={row.variantType}
                      onBlur={(e) => onBlur({ e, idx, row })}
                      error={Boolean(
                        errors?.rowsVariant &&
                          errors?.rowsVariant[idx]?.variantType
                      )}
                      helperText={
                        errors?.rowsVariant &&
                        errors?.rowsVariant[idx]?.variantType?.message
                      }
                    />
                  </TableCellStyled>
                  <TableCellStyled width="48%">
                    <InputTags
                      sx={{ width: "95%" }}
                      name="variantValue"
                      tagsValue={row.variantValue}
                      onBlur={(value) => onBlurTags({ value, idx, row })}
                      error={Boolean(
                        errors?.rowsVariant &&
                          errors?.rowsVariant[idx]?.variantValue
                      )}
                      helperText={
                        errors?.rowsVariant &&
                        errors?.rowsVariant[idx]?.variantValue?.message
                      }
                    />
                  </TableCellStyled>
                  <TableCellStyled width="2%">
                    <IconButton
                      aria-label="delete"
                      onClick={() => {
                        removeVariantClick(idx);
                      }}
                    >
                      <CloseIcon />
                    </IconButton>
                  </TableCellStyled>
                </TableRow>
              ))}
              {rowsVariant.length === 1 && (
                <TableRow
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCellStyled width="30%" colSpan={2}>
                    <PrimaryButton
                      variant="outlined"
                      onClick={() => {
                        const initialValue = [
                          ...rowsVariant,
                          createData("Variant 2", "", []),
                        ];
                        setValue("rowsVariant", initialValue, {
                          shouldValidate: true,
                        });
                        setValue(
                          "variantList",
                          generateVariantList(initialValue, variantList)
                        );
                      }}
                      dashedBorder
                    >
                      Add Variant
                    </PrimaryButton>
                  </TableCellStyled>
                </TableRow>
              )}
            </TableBody>
          </TableStyled>
        </TableContainerStyled>
      </Grid>
      <Grid item md="12">
        <Grid container spacing={2}>
          <Grid item md={3}>
            <TextField
              fullWidth
              type="number"
              id="base_price"
              decimalScale={2}
              placeholder="Price"
              textLeft="$"
              allowNegative={false}
              thousandSeparator=","
              value={allPrice}
              onChange={(e) =>
                setAllPrice(
                  e.target.value && Number(e.target.value.replace(/,/g, ""))
                )
              }
            />
          </Grid>
          <Grid item md={3}>
            <TextField
              fullWidth
              type="number"
              id="stock"
              allowNegative={false}
              placeholder="Product Stock"
              value={allStock}
              onChange={(e) => setAllStock(e.target.value)}
            />
          </Grid>
          <Grid item md={4}>
            <TextField
              fullWidth
              id="stock"
              placeholder="Input SKU Product"
              value={allSKU}
              onChange={(e) => setAllSKU(e.target.value)}
            />
          </Grid>
          <Grid item md={2}>
            <PrimaryButton variant="contained" onClick={applyToAll}>
              Apply to All
            </PrimaryButton>
          </Grid>
        </Grid>
      </Grid>
      <Grid item md="12">
        <Card variant="outlined">
          <CardContent>
            <TableContainerVariant component={Paper} variant="outlined">
              <TableStyled>
                <TableHead>
                  <TableRow>
                    {rowsVariant[0] && (
                      <TableCellFirst width="18%" align="center">
                        {rowsVariant[0].variantType || "Variant 1"}
                      </TableCellFirst>
                    )}
                    {rowsVariant[1] && (
                      <TableCell width="15%" align="center">
                        {rowsVariant[1].variantType || "Variant 2"}
                      </TableCell>
                    )}
                    {header.map((item, index) => (
                      <TableCell key={index} align="center">
                        {item}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {variantList.map((item, idx) => {
                    const lastRowStyle =
                      idx === variantList.length - 1
                        ? {
                            borderBottom: 0,
                          }
                        : {};

                    return (
                      <>
                        <TableRow>
                          <TableCellFirst
                            rowSpan={item.details.length + 1}
                            sx={{
                              ...lastRowStyle,
                              padding: "8px",
                            }}
                          >
                            <Stack
                              direction="column"
                              spacing={1}
                              alignItems="center"
                            >
                              <Typography fontSize={14}>
                                {item.firstVariant}
                              </Typography>
                              {item.firstVariant && (
                                <ImageDropzone
                                  onDrop={(acceptedFiles, rejectedFiles) =>
                                    onDrop(acceptedFiles, rejectedFiles, idx)
                                  }
                                  maxFiles={1}
                                  infoText={() => "Variant Photo"}
                                  image={item.productVariantImg}
                                  imageIndex={idx}
                                  onDelete={(i) => onDrop([], [], i)}
                                  error={Boolean(
                                    errors?.variantList &&
                                      errors?.variantList[idx] &&
                                      errors?.variantList[idx]
                                        ?.productVariantImg
                                  )}
                                  helperText={
                                    errors?.variantList &&
                                    errors?.variantList[idx] &&
                                    errors?.variantList[idx]?.productVariantImg
                                      ?.message
                                  }
                                  sxContainer={{
                                    width: "145px",
                                    height: "145px",
                                  }}
                                />
                              )}
                            </Stack>
                          </TableCellFirst>
                        </TableRow>
                        {item.details.map((details, detailIdx) => {
                          const objectKeys = Object.keys(details);
                          const allowedKeys = [
                            "secondVariant",
                            "base_price",
                            "stock",
                            "discount",
                            "sku",
                          ];
                          return (
                            <TableRow
                              key={detailIdx}
                              sx={{
                                "&:last-child td, &:last-child th": {
                                  borderBottom: 0,
                                },
                              }}
                            >
                              {objectKeys.map((key, objectKeyIdx) => {
                                if (
                                  key === "secondVariant" &&
                                  rowsVariant.length === 1
                                ) {
                                  return "";
                                }
                                if (key === "secondVariant") {
                                  return (
                                    <TableCell
                                      key={objectKeyIdx}
                                      align="center"
                                    >
                                      {details[key]}
                                    </TableCell>
                                  );
                                }

                                if (key === "base_price") {
                                  return (
                                    <TableCell key={objectKeyIdx} width="18%">
                                      <Tooltip
                                        {...tooltipPriceProps}
                                        title={getPriceWarningMsg({
                                          isBundle: item?.has_active_bundle,
                                        })}
                                        placement="top"
                                      >
                                        <div>
                                          <TextField
                                            fullWidth
                                            type="number"
                                            id="base_price"
                                            decimalScale={2}
                                            placeholder="Price"
                                            textLeft="$"
                                            allowNegative={false}
                                            thousandSeparator=","
                                            disabled={
                                              dataProductById?.has_active_bundle
                                            }
                                            onChange={(e) => {
                                              onChangeCell(
                                                e.target.value &&
                                                  Number(
                                                    e.target.value.replace(
                                                      /,/g,
                                                      ""
                                                    )
                                                  ),
                                                idx,
                                                key,
                                                detailIdx
                                              );
                                              onChangeCell(
                                                details?.discount,
                                                idx,
                                                "discount",
                                                detailIdx
                                              );
                                            }}
                                            value={details[key]}
                                            error={Boolean(
                                              errors?.variantList &&
                                                errors?.variantList[idx] &&
                                                errors?.variantList[idx]
                                                  ?.details &&
                                                errors?.variantList[idx]
                                                  ?.details[detailIdx]
                                                  ?.base_price
                                            )}
                                            helperText={
                                              errors?.variantList &&
                                              errors?.variantList[idx] &&
                                              errors?.variantList[idx]
                                                ?.details &&
                                              errors?.variantList[idx]?.details[
                                                detailIdx
                                              ]?.base_price?.message
                                            }
                                          />
                                        </div>
                                      </Tooltip>
                                      {errors?.variantList &&
                                        !errors?.variantList[idx] &&
                                        errors?.variantList[idx]?.details &&
                                        errors?.variantList[idx]?.details[
                                          detailIdx
                                        ]?.base_price?.message && (
                                          <ErrorSpace />
                                        )}
                                    </TableCell>
                                  );
                                }

                                if (key === "stock") {
                                  return (
                                    <TableCell key={objectKeyIdx} width="15%">
                                      <TextField
                                        type="number"
                                        allowNegative={false}
                                        value={details[key]}
                                        onChange={(e) => {
                                          onChangeCell(
                                            Number(e.target.value),
                                            idx,
                                            key,
                                            detailIdx
                                          );
                                          onChangeCell(
                                            details?.min_order,
                                            idx,
                                            "min_order",
                                            detailIdx
                                          );
                                        }}
                                        onBlur={(e) =>
                                          onChangeCell(
                                            Number(e.target.value) > 0
                                              ? "LIMITED"
                                              : "EMPTY",
                                            idx,
                                            "product_availability",
                                            detailIdx
                                          )
                                        }
                                        placeholder="Stock"
                                        error={Boolean(
                                          errors?.variantList &&
                                            ((errors?.variantList[idx] &&
                                              errors?.variantList[idx]
                                                ?.details &&
                                              errors?.variantList[idx]?.details[
                                                detailIdx
                                              ]?.stock) ||
                                              (errors?.variantList[idx] &&
                                                errors?.variantList[idx]
                                                  ?.details &&
                                                errors?.variantList[idx]
                                                  ?.details[detailIdx]
                                                  ?.min_order))
                                        )}
                                        helperText={
                                          errors?.variantList &&
                                          ((errors?.variantList[idx] &&
                                            errors?.variantList[idx]?.details &&
                                            errors?.variantList[idx]?.details[
                                              detailIdx
                                            ]?.stock?.message) ||
                                            (errors?.variantList[idx] &&
                                              errors?.variantList[idx]
                                                ?.details &&
                                              errors?.variantList[idx]?.details[
                                                detailIdx
                                              ]?.min_order?.message))
                                        }
                                      />
                                      {errors?.variantList &&
                                        !errors?.variantList[idx] &&
                                        errors?.variantList[idx]?.details &&
                                        errors?.variantList[idx]?.details[
                                          detailIdx
                                        ]?.stock?.message &&
                                        !errors?.variantList[idx] &&
                                        errors?.variantList[idx]?.details &&
                                        errors?.variantList[idx]?.details[
                                          detailIdx
                                        ]?.min_order?.message && <ErrorSpace />}
                                    </TableCell>
                                  );
                                }

                                if (key === "discount") {
                                  return (
                                    <TableCell key={objectKeyIdx} width="16%">
                                      <Stack
                                        direction="column"
                                        alignItems="center"
                                        spacing={2}
                                      >
                                        <Tooltip
                                          {...tooltipPriceProps}
                                          title={getDiscountStatusWarningMsg({
                                            isBundle: item?.has_active_bundle,
                                          })}
                                          placement="top"
                                        >
                                          <div>
                                            <SwitchInput
                                              value={details[key]?.status}
                                              onChange={(e) =>
                                                onChangeCell(
                                                  {
                                                    ...details[key],
                                                    status:
                                                      e.target.value ===
                                                      "INACTIVE"
                                                        ? "ACTIVE"
                                                        : "INACTIVE",
                                                    final_price:
                                                      getFinalPriceValue({
                                                        idx,
                                                        detailIdx,
                                                        key,
                                                        status:
                                                          e.target.value ===
                                                          "INACTIVE"
                                                            ? "ACTIVE"
                                                            : "INACTIVE",
                                                      }),
                                                  },
                                                  idx,
                                                  key,
                                                  detailIdx
                                                )
                                              }
                                              checked={
                                                details[key]?.status ===
                                                "ACTIVE"
                                              }
                                              disabled={
                                                dataProductById?.has_active_bundle
                                              }
                                            />
                                          </div>
                                        </Tooltip>
                                        {details[key]?.status === "ACTIVE" && (
                                          <Tooltip
                                            {...tooltipPriceProps}
                                            title={getDiscountPriceWarningMsg({
                                              isBundle: item?.has_active_bundle,
                                            })}
                                            placement="top"
                                          >
                                            <div>
                                              <Controller
                                                name={`variantList.${idx}.details.${detailIdx}.${key}.final_price`}
                                                control={control}
                                                render={({
                                                  field,
                                                  fieldState: { error },
                                                }) => (
                                                  <TextField
                                                    {...field}
                                                    type="number"
                                                    decimalScale={2}
                                                    onChange={(e) => {
                                                      const customEvent = {
                                                        ...e,
                                                        target: {
                                                          ...e.target,
                                                          value:
                                                            e.target.value &&
                                                            Number(
                                                              e.target.value.replace(
                                                                /,/g,
                                                                ""
                                                              )
                                                            ),
                                                        },
                                                      };
                                                      field.onChange(
                                                        customEvent
                                                      );
                                                      if (
                                                        productId &&
                                                        productAction === "edit"
                                                      ) {
                                                        setValue(
                                                          `patchValues.variantList.${idx}.details.${detailIdx}.${key}`,
                                                          customEvent.target
                                                            .value
                                                        );
                                                      }
                                                    }}
                                                    thousandSeparator=","
                                                    placeholder="Discount Price"
                                                    error={Boolean(error)}
                                                    helperText={error?.message}
                                                    disabled={
                                                      dataProductById?.has_active_bundle
                                                    }
                                                  />
                                                )}
                                              />
                                            </div>
                                          </Tooltip>
                                        )}
                                      </Stack>
                                    </TableCell>
                                  );
                                }

                                if (allowedKeys.includes(key)) {
                                  return (
                                    <TableCell key={objectKeyIdx} width="20%">
                                      <TextField
                                        value={details[key]}
                                        onChange={(e) =>
                                          onChangeCell(
                                            e.target.value || null,
                                            idx,
                                            key,
                                            detailIdx
                                          )
                                        }
                                        placeholder={
                                          key === "sku" && "SKU Code"
                                        }
                                        error={Boolean(
                                          errors?.variantList &&
                                            errors?.variantList[idx] &&
                                            errors?.variantList[idx]?.details &&
                                            errors?.variantList[idx]?.details[
                                              detailIdx
                                            ]?.sku
                                        )}
                                        helperText={
                                          errors?.variantList &&
                                          errors?.variantList[idx] &&
                                          errors?.variantList[idx]?.details &&
                                          errors?.variantList[idx]?.details[
                                            detailIdx
                                          ]?.sku?.message
                                        }
                                      />
                                      {errors?.variantList &&
                                        !errors?.variantList[idx] &&
                                        errors?.variantList[idx]?.details &&
                                        errors?.variantList[idx]?.details[
                                          detailIdx
                                        ]?.sku?.message && <ErrorSpace />}
                                    </TableCell>
                                  );
                                }
                              })}
                            </TableRow>
                          );
                        })}
                      </>
                    );
                  })}
                </TableBody>
              </TableStyled>
            </TableContainerVariant>
          </CardContent>
        </Card>
      </Grid>
      <Grid item md="12">
        <TextField
          fullWidth
          type="number"
          name="min_order"
          value={minOrder}
          allowNegative={false}
          label="*Minimum Order"
          placeholder="Input your minimal order"
          onChange={setMinOrderVariants}
          error={Boolean(
            errors?.variantList &&
              errors?.variantList[0]?.details &&
              errors?.variantList[0]?.details[0]?.min_order
          )}
          helperText={
            errors?.variantList &&
            errors?.variantList[0]?.details &&
            errors?.variantList[0]?.details[0]?.min_order?.message
          }
        />
      </Grid>
      {/* <Grid item md="5">
        <Label htmlFor="wholesalePrice" value="*Wholesale Price" optional />
        <PrimaryButton variant="outlined" dashedBorder>
          Add Wholesale
        </PrimaryButton>
      </Grid> */}
    </Grid>
  );
}

export default memo(AddVariant);
