// React
import React, { memo, useCallback, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router";
import { Controller, useFormContext } from "react-hook-form";

// MUI Components
import { Grid, styled, InputAdornment } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

// Components
import TextField from "../../../components/input/TextField";
import ImageDropzone from "../../../components/UploadImage";
import useNotification from "../../../hooks/useNotification";

const MAX_NUMBER_IMAGES = 5;

const ImagesDropZoneContainer = styled("div")(() => ({
  display: "flex",
  flexDirection: "row",
  flexWrap: "wrap",
  marginBottom: "30px",
  marginTop: "10px",
}));

const ProductsPhotos = (props) => {
  const { data: allData } = props;
  const photosSection = useRef(null);
  const {
    formState: { errors },
    setValue,
    getValues,
    control,
  } = useFormContext();
  const { data: dataProductById } = useSelector(
    (state) => state.getProductById
  );
  const { productAction, productId } = useParams();
  const { productAdditionalImages, productImageCovers } = getValues();
  const [_msg, sendNotification] = useNotification();
  const maxFiles =
    MAX_NUMBER_IMAGES -
    ((productImageCovers ? 1 : 0) + productAdditionalImages?.length);
  const onDrop = useCallback(
    (acceptedFiles, fileRejections, picIdx) => {
      const currentImages = [productImageCovers, ...productAdditionalImages];
      const uploadedFiles =
        acceptedFiles.length > 0
          ? acceptedFiles
          : fileRejections.map(({ file }) => file);

      // Set an error toaster if uploaded images exceed maximum
      if (fileRejections?.length > maxFiles) {
        sendNotification({
          msg: `Too many files. Maximum is ${MAX_NUMBER_IMAGES} files`,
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
      if (
        picIdx !== 0 &&
        listFilesType &&
        listFilesType?.includes("file-invalid-type")
      ) {
        sendNotification({
          msg: "File type must be an image",
          variant: "error",
        });

        return 0;
      }

      if (
        currentImages.length > 1 &&
        currentImages.length < MAX_NUMBER_IMAGES &&
        !errors?.productAdditionalImages?.length
      ) {
        currentImages.splice(currentImages.length, 0, ...uploadedFiles);
      } else {
        uploadedFiles.forEach((file, fileIndex) => {
          const index = uploadedFiles.length > 1 ? fileIndex : picIdx;
          currentImages[index] = file;
        });
      }

      // Set Main Image Product
      const changedImageCover = currentImages.find(
        (image, imageIdx) => typeof image !== "string" && imageIdx === 0
      );

      if (changedImageCover) {
        setValue("productImageCovers", changedImageCover, {
          shouldValidate: true,
        });
      }

      // Set Additional Images Product
      setValue(
        "productAdditionalImages",
        [...currentImages.filter((_item, idx) => idx !== 0 && idx < 5)],
        {
          shouldValidate: true,
        }
      );

      // Set Images value if in Edit Product Page
      if (productId && productAction === "edit") {
        if (changedImageCover) {
          setValue("patchValues.productImageCovers", changedImageCover, {
            shouldValidate: true,
          });
        }
        setValue(
          "patchValues.additional_image_urls",
          [
            ...currentImages.filter(
              (item, currentImageIdx) =>
                currentImageIdx !== 0 && typeof item === "string"
            ),
          ],
          {
            shouldValidate: true,
          }
        );
        setValue(
          "patchValues.productAdditionalImages",
          [
            ...currentImages.filter(
              (item, currentImageIdx) =>
                currentImageIdx !== 0 && typeof item !== "string"
            ),
          ],
          {
            shouldValidate: true,
          }
        );
      }
      photosSection.current.focus();
    },
    [
      sendNotification,
      setValue,
      productAdditionalImages,
      productImageCovers,
      errors,
      productId,
      productAction,
    ]
  );

  const handleDelete = useCallback(
    (index) => {
      const currentImages = [productImageCovers, ...productAdditionalImages];
      currentImages[index] = null;

      setValue("productImageCovers", currentImages[0], {
        shouldValidate: true,
      });
      setValue(
        "productAdditionalImages",
        [...currentImages.filter((item, idx) => item && idx !== 0)],
        {
          shouldValidate: true,
        }
      );
      if (productId && productAction === "edit") {
        const changedImageCover = currentImages.find(
          (image, imageIdx) => typeof image !== "string" && imageIdx === 0
        );
        if (changedImageCover) {
          setValue("patchValues.productImageCovers", changedImageCover, {
            shouldValidate: true,
          });
        }
        if (index !== 0) {
          const additionalImagesUrl = currentImages.filter(
            (image, imageIdx) => imageIdx !== 0 && typeof image === "string"
          );
          const additionalImagesFile = currentImages.filter(
            (image, imageIdx) =>
              image && imageIdx !== 0 && typeof image !== "string"
          );

          if (additionalImagesFile.length > 0) {
            setValue(
              "patchValues.productAdditionalImages",
              additionalImagesFile,
              {
                shouldValidate: true,
              }
            );
          }
          setValue(
            "patchValues.additional_image_urls",
            additionalImagesUrl.length > 0 ? additionalImagesUrl : [null],
            {
              shouldValidate: true,
            }
          );
        }
      }
    },
    [
      setValue,
      productImageCovers,
      productAdditionalImages,
      productId,
      productAction,
    ]
  );
  const DropzonesComponent = useCallback(() => {
    const Dropzones = [];

    const currentImage = (i) => {
      if (i === 0) {
        return productImageCovers;
      }

      return productAdditionalImages[i - 1];
    };

    for (let i = 0; i < MAX_NUMBER_IMAGES; i++) {
      Dropzones.push(
        <ImageDropzone
          onDrop={(acceptedFiles, fileRejections) =>
            onDrop(acceptedFiles, fileRejections, i)
          }
          key={i}
          infoText={(imageIndex) =>
            (imageIndex === 0 && "Main Photos") || `Pics. ${imageIndex + 1}`
          }
          imageIndex={i}
          image={currentImage(i) || null}
          onDelete={handleDelete}
          totalImages={MAX_NUMBER_IMAGES}
          maxFiles={maxFiles}
          error={Boolean(
            i === 0
              ? errors?.productImageCovers
              : errors?.productAdditionalImages &&
                  errors?.productAdditionalImages[i - 1]
          )}
          helperText={
            i === 0
              ? errors?.productImageCovers?.message
              : errors?.productAdditionalImages &&
                errors?.productAdditionalImages[i - 1]?.message
          }
          sxContainer={{ width: "17%", margin: "10px" }}
        />
      );
    }
    return Dropzones;
  }, [
    handleDelete,
    onDrop,
    errors,
    productAdditionalImages,
    productImageCovers,
  ]);

  const setManageProductExistValues = useCallback(() => {
    if (
      Object.keys(dataProductById).length > 0 &&
      productId &&
      productAction === "edit"
    ) {
      const {
        additional_image_urls,
        cover_image_url_700,
        additional_video_urls,
      } = dataProductById;
      setValue("productImageCovers", cover_image_url_700);
      setValue("productAdditionalImages", additional_image_urls);
      setValue("additional_video_url", additional_video_urls[0]);
      setValue("additional_video_urls", additional_video_urls);
    }
  }, [dataProductById, productId, productAction, setValue]);

  useEffect(() => {
    setManageProductExistValues();
  }, [setManageProductExistValues, allData]);

  return (
    <Grid container rowSpacing={2}>
      <Grid item md="12">
        <ImagesDropZoneContainer ref={photosSection}>
          <DropzonesComponent />
        </ImagesDropZoneContainer>
      </Grid>
      <Grid item md="12">
        <Controller
          name="additional_video_url"
          control={control}
          render={({ field: { ref, onChange, ...field } }) => (
            <TextField
              {...field}
              inputRef={ref}
              onChange={(e) => {
                onChange(e);
                setValue("additional_video_urls.0", e.target.value, {
                  shouldValidate: true,
                });
                if (productId && productAction === "edit") {
                  setValue(
                    "patchValues.additional_video_urls.0",
                    e.target.value
                  );
                }
              }}
              optional
              fullWidth
              startAdornment={
                <InputAdornment position="start">
                  <AddIcon />
                </InputAdornment>
              }
              label="Product Video URL"
              placeholder="Add Video URL"
              error={Boolean(
                errors.additional_video_urls && errors.additional_video_urls[0]
              )}
              helperText={
                errors.additional_video_urls &&
                errors.additional_video_urls[0]?.message
              }
            />
          )}
        />
      </Grid>
    </Grid>
  );
};

export default memo(ProductsPhotos);
