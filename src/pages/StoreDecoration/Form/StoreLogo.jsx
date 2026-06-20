import React, { memo, useMemo, useCallback } from "react";
import { Controller, useFormContext } from "react-hook-form";
import DragAndDropForm from "../../../components/DragAndDropForm";
import { MAX_IMAGE_FILE_SIZE } from "../../../constants/storeDecorationConst";

function StoreLogo() {
  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext();
  const acceptFile = useMemo(
    () => ({
      "image/*": [".png", ".jpg"],
    }),
    []
  );

  const onDropCallback = useCallback(
    ({ acceptedFiles, onChange }) => {
      onChange(acceptedFiles[0]);
      setValue("patchValues.store_logo", acceptedFiles[0]);
    },
    [setValue]
  );

  const onDelete = ({ onChange }) => onChange(undefined);

  const renderForm = useCallback(
    ({ value, onChange }) => (
      <DragAndDropForm
        label="*Upload File"
        accept={acceptFile}
        file={value}
        maxSize={MAX_IMAGE_FILE_SIZE}
        onDrop={(acceptedFiles) => onDropCallback({ acceptedFiles, onChange })}
        onDelete={() => onDelete({ onChange })}
        error={errors?.store_logo}
        helperText={errors?.store_logo && errors?.store_logo?.message}
      />
    ),
    [onDropCallback, acceptFile, errors]
  );

  return (
    <Controller
      name="store_logo"
      control={control}
      render={({ field }) => renderForm(field)}
    />
  );
}

export default memo(StoreLogo);
