import React, { memo, useCallback } from "react";
import { Controller, useFormContext } from "react-hook-form";
import DragAndDropForm from "../../../components/DragAndDropForm";
import { MAX_IMAGE_FILE_SIZE } from "../../../constants/storeDecorationConst";

function StoreBanner() {
  const { control, setValue } = useFormContext();
  const acceptFile = {
    "image/*": [".png", ".jpg"],
  };

  const onDropCallback = useCallback(
    ({ acceptedFiles, onChange }) => {
      onChange(acceptedFiles[0]);
      setValue("patchValues.store_banner", acceptedFiles[0]);
    },
    [setValue]
  );

  const onDelete = ({ onChange }) => onChange(undefined);

  const renderForm = ({ value, onChange }, { error }) => (
    <DragAndDropForm
      label="*Upload File"
      accept={acceptFile}
      file={value}
      maxSize={MAX_IMAGE_FILE_SIZE}
      onDrop={(acceptedFiles) => onDropCallback({ acceptedFiles, onChange })}
      onDelete={() => onDelete({ onChange })}
      error={error}
      helperText={error?.message}
    />
  );

  return (
    <Controller
      name="store_banner"
      control={control}
      render={({ field, fieldState }) => renderForm(field, fieldState)}
    />
  );
}

export default memo(StoreBanner);
