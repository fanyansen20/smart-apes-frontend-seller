import React, { memo, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Grid, Stack } from "@mui/material";
import Button from "@mui/material/Button";
import RemoveIcon from "@mui/icons-material/Remove";
import CircularProgress, {
  circularProgressClasses,
} from "@mui/material/CircularProgress";
import TextField from "../../../components/input/TextField";
import TextArea from "../../../components/TextArea";
import SelectInput from "../../../components/Select";
import Label from "../../../components/input/LabelInput";
import { useSelector, useDispatch } from "react-redux";
import { paramCase } from "change-case";
import { Controller, useFormContext } from "react-hook-form";
import {
  fetchProductByName,
  resetStatus as resetStatusProductName,
} from "../../../store/checkProductName/checkProductNameSlice";
import SwitchInput from "../../../components/Switch";
import Typography from "@mui/material/Typography";
import { fetchSpecificationsByCategoryId } from "../../../store/getSpecificationsByCategoryId/getSpecificationsByCategoryIdSlice";
import { styles } from "../Style";
import AddIcon from "@mui/icons-material/Add";

function ProductInformation(props) {
  const {
    formState: { errors },
    control,
    setValue,
    getValues,
  } = useFormContext();
  const dispatch = useDispatch();
  const { productAction, productId } = useParams();
  const { shop } = useSelector((state) => state.auth.authData);
  const { status } = useSelector((state) => state.productByName);
  const { data: dataProductById } = useSelector(
    (state) => state.getProductById
  );
  const { selectedNestedCategory, specificationOptions, specificationsList } =
    getValues();

  const productCategory = useSelector((state) => state.productCategory.data);
  const {
    data: specificationsByCategoryId,
    status: getSpecificationsByCategoryIdStatus,
  } = useSelector((state) => state.getSpecificationsByCategoryId);

  const onChangeProductCategory = (e) => {
    dispatch(fetchSpecificationsByCategoryId({ categoryId: e.target.value }));
    const currentSpecificationsList =
      e.target.item.specifications &&
      e.target.item.specifications.map((item, idx) =>
        idx === 0
          ? {
              id: item.id,
              title: item.title,
              is_show: true,
              specifications_value_list: item.specification_values || [],
              specification_value: "",
              specification_value_id: null,
            }
          : undefined
      );

    const currentSpecificationOptions = e.target.item.specifications || [];

    setValue(
      "specificationsList",
      currentSpecificationsList.filter((item) => !!item)
    );
    setValue("specificationOptions", currentSpecificationOptions);
    setValue("selectedNestedCategory", e.target.nestedLabel);
    setValue("child_category_id", e.target.value, { shouldValidate: true });
    if (productId && productAction === "edit") {
      setValue(
        "patchValues.specificationsList",
        currentSpecificationsList.filter((item) => !!item)
      );
      setValue("patchValues.child_category_id", e.target.value);
    }
  };

  const onChangeSpecification = (e, item, idx) => {
    const selectedSpecifications = specificationOptions?.find(
      (itemValue) => itemValue.title === e.target.label
    );
    const currentSpecificationsList = [...specificationsList];
    currentSpecificationsList.splice(idx, 1, {
      ...item,
      id: selectedSpecifications?.id,
      title: selectedSpecifications?.title || e.target.value,
      specification_value: "",
      specification_value_id: null,
      specifications_value_list:
        selectedSpecifications?.specification_values || [],
    });

    setValue(
      "specificationsList",
      currentSpecificationsList.filter((item) => !!item),
      { shouldValidate: true }
    );
    if (productId && productAction === "edit") {
      setValue(
        "patchValues.specificationsList",
        currentSpecificationsList.filter((item) => !!item),
        { shouldValidate: true }
      );
    }
  };

  const addOrRemoveSpesification = (item, idx, is_show, is_last, action) => {
    const selectedSpecificationOption = specificationOptions?.find(
      (value) => value.title === item?.title
    );
    const currentSpecificationsList = [...specificationsList];
    const currentSpecificationOptions = [...specificationOptions];
    if (!is_last) {
      currentSpecificationsList.splice(
        idx,
        1,
        is_show
          ? {
              id: null,
              title: "",
              is_show,
              specification_value: "",
              specification_value_id: null,
              specifications_value_list: [],
            }
          : undefined
      );
    }
    if (action === "add" && is_last) {
      currentSpecificationsList.splice(
        idx + 1,
        1,
        is_show
          ? {
              id: null,
              title: "",
              is_show,
              specification_value: "",
              specification_value_id: null,
              specifications_value_list: [],
            }
          : undefined
      );
    }
    if (action === "remove") {
      currentSpecificationOptions.splice(
        specificationOptions?.indexOf(selectedSpecificationOption),
        1,
        {
          ...selectedSpecificationOption,
          is_show: false,
        }
      );
    }

    setValue(
      "specificationsList",
      currentSpecificationsList.filter((item) => !!item),
      { shouldValidate: true }
    );
    setValue("specificationOptions", currentSpecificationOptions, {
      shouldValidate: true,
    });
    if (productId && productAction === "edit") {
      setValue(
        "patchValues.specificationsList",
        currentSpecificationsList.filter((item) => !!item),
        { shouldValidate: true }
      );
    }
  };

  const availableSpesificationsList = (item) => {
    const currentSpecificationsTitle = specificationsList.map(
      (item) => item.title
    );

    const availableList = specificationOptions
      .map((value) => {
        if (!currentSpecificationsTitle.includes(value.title)) {
          return {
            label: value.title,
            value: value.id,
          };
        }
        return undefined;
      })
      .filter((item) => !!item);

    if (availableList.length > 0) {
      return availableList;
    } else {
      return [
        {
          label: item.title,
          value: item.id,
        },
      ];
    }
  };

  const onChangeSpecificationValue = (e, item, idx) => {
    const currentSpecificationsList = [...specificationsList];
    currentSpecificationsList.splice(idx, 1, {
      ...item,
      specification_value: e.target.label,
      specification_value_id: e.target.value,
    });

    setValue(
      "specificationsList",
      currentSpecificationsList.filter((item) => !!item),
      { shouldValidate: true }
    );
    if (productId && productAction === "edit") {
      setValue(
        "patchValues.specificationsList",
        currentSpecificationsList.filter((item) => !!item),
        { shouldValidate: true }
      );
    }
  };

  const getSpecificationByTitle = (title) =>
    specificationOptions?.find(
      (itemValue) => itemValue?.title?.toUpperCase() === title?.toUpperCase()
    );

  const onBlurSpecificationTitle = (e, item, idx) => {
    setValue(
      `specificationsList.${idx}`,
      {
        ...item,
        id: getSpecificationByTitle(e.target.value)?.id,
        title: e.target.value,
        specification_value:
          specificationsList?.[idx]?.specification_value || "",
        specification_value_id: null,
        specifications_value_list: [],
      },
      { shouldValidate: true }
    );
    if (productId && productAction === "edit") {
      setValue(
        `patchValues.specificationsList.${idx}`,
        {
          ...item,
          id: getSpecificationByTitle(e.target.value)?.id,
          title: e.target.value,
          specification_value:
            specificationsList?.[idx]?.specification_value || "",
          specification_value_id: null,
          specifications_value_list: [],
        },
        { shouldValidate: true }
      );
    }
  };

  const onBlurSpecificationValue = (e, item, idx) => {
    setValue(
      `specificationsList.${idx}`,
      {
        ...item,
        title: specificationsList[idx]?.title,
        specification_value: e.target.value,
        specification_value_id: null,
        specifications_value_list: [],
      },
      { shouldValidate: true }
    );
    if (productId && productAction === "edit") {
      setValue(
        `patchValues.specificationsList.${idx}`,
        {
          ...item,
          title: specificationsList[idx]?.title,
          specification_value: e.target.value,
          specification_value_id: null,
          specifications_value_list: [],
        },
        { shouldValidate: true }
      );
    }
  };

  const setManageProductExistValues = useCallback(() => {
    if (
      Object.keys(dataProductById).length > 0 &&
      productId &&
      dataProductById?.id === productId &&
      productAction === "edit"
    ) {
      const {
        title,
        desc,
        is_featured,
        category_tree,
        details,
        specification_values,
      } = dataProductById;
      const nestedCategoryName = [];
      category_tree?.forEach((item) => {
        if (item?.order_level && item?.display_string) {
          nestedCategoryName[item?.order_level] = item?.display_string;
        }
      });
      const selectedLabelCategory = nestedCategoryName
        .filter((item) => item)
        .join(" > ");
      const selectedCategory = category_tree[category_tree?.length - 1];

      const detailsSpecification = details.map((item) => ({
        id: null,
        title: item.key,
        is_show: true,
        specification_value: item.value,
        specification_value_id: null,
      }));

      const selectedSpecifications = specification_values.map((item) => ({
        id: item.specification.id,
        title: item.specification.title,
        is_show: true,
        specification_value: item.name,
        specification_value_id: item.id,
      }));

      const mapSelectedSpesificationsList =
        selectedSpecifications.concat(detailsSpecification);

      setValue("title", title);
      setValue("desc", desc);
      setValue("descText", desc?.replace(/<br \/>/g, "\n"));
      setValue("is_featured", is_featured);
      setValue("selectedNestedCategory", selectedLabelCategory);
      setValue("child_category_id", selectedCategory?.id);

      dispatch(
        fetchSpecificationsByCategoryId({ categoryId: selectedCategory?.id })
      ).then((res) => {
        if (res?.payload) {
          const specificationByCategoryId = res?.payload;

          const { id, title } =
            specificationByCategoryId && specificationByCategoryId.length > 0
              ? specificationByCategoryId[0]
              : {};
          setValue("specificationOptions", specificationByCategoryId);
          setValue(
            "specificationsList",
            mapSelectedSpesificationsList.length > 0
              ? mapSelectedSpesificationsList
              : [
                  {
                    id,
                    title,
                    is_show: true,
                    specification_value: "",
                    specification_value_id: null,
                  },
                ]
          );
        }
      });
    }
  }, [dataProductById, productId, productAction, setValue, dispatch]);

  useEffect(() => {
    if (specificationOptions?.length === 0) {
      setManageProductExistValues();
    }
  }, [setManageProductExistValues, specificationOptions]);

  useEffect(() => {
    if (!getValues()?.titleChecker) {
      dispatch(resetStatusProductName());
    }
  }, [getValues, dispatch]);

  useEffect(() => {
    if (status === "succeeded") {
      setValue("titleChecker", getValues().title, { shouldValidate: true });
    }
  }, [status, setValue, getValues, dispatch]);

  useEffect(() => {
    if (productId) {
      setValue("specificationOptions", []);
    }
  }, [productId, dispatch, setValue]);

  return (
    <Grid container rowSpacing={2} tabIndex={1}>
      <Grid item md="12">
        <Controller
          name="title"
          control={control}
          render={({ field: { onChange, value, onBlur } }) => (
            <TextField
              id="title"
              fullWidth
              displayCount
              value={value}
              onChange={(e) => {
                if (status === "succeeded") {
                  dispatch(resetStatusProductName());
                  setValue("titleChecker", "", { shouldValidate: true });
                }
                onChange(e);
                if (productId && productAction === "edit") {
                  setValue("patchValues.title", e.target.value);
                }
              }}
              onBlur={(e) => {
                if (
                  (status === "idle" || status === "failed") &&
                  e.target.value !== dataProductById?.title
                ) {
                  dispatch(
                    fetchProductByName({
                      title: e.target.value,
                      shop_id: shop.id,
                    })
                  );
                }
                onBlur(e);
              }}
              maxLength={200}
              label="*Product Name"
              placeholder="Insert your Product Name"
              error={Boolean(errors.title || errors.titleChecker)}
              helperText={errors.title?.message || errors.titleChecker?.message}
            />
          )}
        />
      </Grid>
      <Grid item md="12">
        <SelectInput
          nestedMenu
          name="product_category"
          labelSelect="*Product Category"
          placeholder="Select your Category"
          itemValues={productCategory}
          defaultValue={selectedNestedCategory}
          onChange={onChangeProductCategory}
          error={Boolean(errors.child_category_id)}
          helperText={errors.child_category_id?.message}
        />
      </Grid>
      {specificationsList.length > 0 &&
        getSpecificationsByCategoryIdStatus !== "loading" && (
          <Grid item md="12">
            <Label htmlFor="productStatus" value="*Product Specification" />
            <Grid container spacing={2}>
              {specificationsList.map((item, idx) => {
                if (item.is_show) {
                  const formatTitleCase = item?.title && paramCase(item.title);
                  const specificationValues =
                    specificationsByCategoryId?.find(
                      (specification) => specification?.title === item?.title
                    )?.values || [];

                  return (
                    <>
                      {/* active row */}
                      <Grid item md="3">
                        {!specificationOptions?.find(
                          (value) => value.title === item.title
                        ) && (
                          <TextField
                            name={"specification_key" + idx}
                            fullWidth
                            value={item.title}
                            placeholder="Insert the specification"
                            onChange={(e) =>
                              onBlurSpecificationTitle(e, item, idx)
                            }
                            error={Boolean(
                              errors?.specificationsList &&
                                errors?.specificationsList[idx]?.title
                            )}
                            helperText={
                              errors?.specificationsList &&
                              errors?.specificationsList[idx]?.title?.message
                            }
                          />
                        )}
                        {specificationOptions?.find(
                          (value) => value.title === item.title
                        ) && (
                          <SelectInput
                            name={formatTitleCase}
                            placeholder="Select the Spesification"
                            itemValues={availableSpesificationsList(item)}
                            defaultValue={item.title}
                            onChange={(e) =>
                              onChangeSpecification(e, item, idx)
                            }
                            error={Boolean(
                              errors?.specificationsList &&
                                errors?.specificationsList[idx]?.title
                            )}
                            helperText={
                              errors?.specificationsList &&
                              errors?.specificationsList[idx]?.title?.message
                            }
                          />
                        )}
                      </Grid>
                      <Grid item md="8">
                        {specificationValues?.length > 0 && (
                          <SelectInput
                            name="specification_value"
                            placeholder="Select the Value of Spesification"
                            itemValues={specificationValues.map((value) => ({
                              label: value.name,
                              value: value.id,
                            }))}
                            defaultValue={item.specification_value}
                            onChange={(e) =>
                              onChangeSpecificationValue(e, item, idx)
                            }
                            error={Boolean(
                              errors?.specificationsList &&
                                errors?.specificationsList[idx]
                                  ?.specification_value
                            )}
                            helperText={
                              errors?.specificationsList &&
                              errors?.specificationsList[idx]
                                ?.specification_value?.message
                            }
                          />
                        )}
                        {(!specificationValues ||
                          specificationValues?.length === 0) && (
                          <TextField
                            name={"specification_value" + idx}
                            fullWidth
                            placeholder="Insert value specification"
                            value={item.specification_value}
                            onChange={(e) =>
                              onBlurSpecificationValue(e, item, idx)
                            }
                            onBlur={(e) =>
                              onBlurSpecificationValue(e, item, idx)
                            }
                            error={Boolean(
                              errors?.specificationsList &&
                                errors?.specificationsList[idx]
                                  ?.specification_value
                            )}
                            helperText={
                              errors?.specificationsList &&
                              errors?.specificationsList[idx]
                                ?.specification_value?.message
                            }
                          />
                        )}
                      </Grid>
                      <Grid item md="1">
                        <Button
                          sx={{
                            height: 43.13,
                          }}
                          variant="contained"
                          color="error"
                          onClick={() => {
                            if (specificationsList.length > 1) {
                              addOrRemoveSpesification(
                                item,
                                idx,
                                false,
                                false,
                                "remove"
                              );
                            }
                          }}
                        >
                          <RemoveIcon />
                        </Button>
                      </Grid>

                      {/* new row */}
                      {idx === specificationsList.length - 1 && (
                        <Grid item md="3">
                          <Stack
                            sx={styles.addSpecificationsBlock}
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            onClick={() => {
                              addOrRemoveSpesification(
                                specificationsList[idx + 1],
                                idx + 1,
                                true,
                                idx + 1 === specificationOptions?.length,
                                "add"
                              );
                            }}
                          >
                            <AddIcon />
                            <Typography sx={styles.addSpecificationsText}>
                              Add more Specification
                            </Typography>
                          </Stack>
                        </Grid>
                      )}
                    </>
                  );
                }

                return undefined;
              })}
            </Grid>
          </Grid>
        )}
      {selectedNestedCategory &&
        getSpecificationsByCategoryIdStatus === "loading" && (
          <Grid item md="12">
            <Stack alignItems="center">
              <CircularProgress
                variant="determinate"
                sx={{
                  color: (theme) => `${theme.palette.grey[200]} !important`,
                }}
                size={40}
                thickness={4}
                {...props}
                value={100}
              />
              <CircularProgress
                variant="indeterminate"
                disableShrink
                sx={{
                  color: "#7E54F1",
                  animationDuration: "750ms",
                  position: "absolute",
                  [`& .${circularProgressClasses.circle}`]: {
                    strokeLinecap: "round",
                  },
                }}
                size={40}
                thickness={4}
                {...props}
              />
            </Stack>
          </Grid>
        )}

      <Grid item md="12">
        <Controller
          name="descText"
          control={control}
          render={({ field: { value, onBlur, onChange } }) => (
            <TextArea
              key="product_desc"
              name="product_description"
              label="*Product Descriptions"
              height={121}
              placeholder="Insert your Product Descriptions"
              onChange={(e) => {
                const desc = e.target?.value?.replace(/\n/g, "<br />");
                onChange(e);
                setValue("desc", desc);
                if (productId && productAction === "edit") {
                  setValue("patchValues.desc", desc);
                }
              }}
              maxLength={3000}
              onBlur={onBlur}
              value={value}
              error={Boolean(errors.desc)}
              helperText={errors.desc?.message}
            />
          )}
        />
      </Grid>
      <Grid item md="12">
        <Controller
          name="is_featured"
          control={control}
          render={({ field: { onChange, ...field } }) => (
            <>
              <Label
                htmlFor="featuredProduct"
                value="*Featured Product"
                tooltip
                tooltipText="Your product will be show as a Featured Product in your Homepage"
              />
              <Stack direction="row" spacing={2} alignItems="center">
                <SwitchInput
                  {...field}
                  onChange={(e) => {
                    onChange(e);
                    if (productId && productAction === "edit") {
                      setValue("patchValues.is_featured", e.target.checked);
                    }
                  }}
                  checked={field.value}
                />
                <Typography fontFamily={"Poppins"}>
                  <b>{field.value ? "Active" : "Inactive"}</b>
                </Typography>
              </Stack>
            </>
          )}
        />
      </Grid>
    </Grid>
  );
}

export default memo(ProductInformation);
