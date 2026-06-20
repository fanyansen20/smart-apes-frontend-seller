import React, { memo } from "react";
import { Controller, useFormContext } from "react-hook-form";
import SunEditorReact from "../../../components/SunEditorReact";

function StoreDescription() {
  const { control, setValue } = useFormContext();

  const buttonList = [
    ["undo", "redo"],
    ["bold", "list", "align"],
  ];

  const setOptions = {
    showPathLabel: false,
  };

  return (
    <Controller
      name="desc"
      control={control}
      render={({ field: { value, onChange }, fieldState: { error } }) => {
        return (
          <SunEditorReact
            setOptions={setOptions}
            buttonList={buttonList}
            defaultValue={value}
            onKeyDown={() => error && onChange("initial")}
            onChange={(v) => {
              onChange(v !== "<p><br></p>" ? v : "");
              setValue("patchValues.desc", v !== "<p><br></p>" ? v : "");
            }}
            error={Boolean(error)}
            helperText={error?.message}
          />
        );
      }}
    />
  );
}

export default memo(StoreDescription);
