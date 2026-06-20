import React, { memo, useState } from "react";
import { Chip, styled } from "@mui/material";
import TextField from "../input/TextField";
import CloseIcon from "@mui/icons-material/Close";

const CustomTextField = styled(TextField)(() => ({
  flexFlow: "wrap",
  gap: 10,
  "&.MuiInputBase-root": {
    "&.MuiInputBase-input": {
      width: "unset",
    },
  },
}));

const CustomCloseIcon = styled(CloseIcon)(() => ({
  fontSize: "12px !important",
  color: "#000000 !important",
}));

const CustomChip = styled(Chip)(() => ({
  background: "#A0A0A0",
  borderRadius: 2,
  height: 30,
}));

function InputTags(props) {
  const { tagsValue, onChange, placeholder, onBlur, ...allProps } = props;
  const [tagInputValue, setTagInputValue] = useState("");

  const handleDelete = (deletedIdx) => {
    const updatedTags = tagsValue?.filter(
      (_val, valIdx) => valIdx !== deletedIdx
    );
    onChange && onChange(updatedTags);
    onBlur && onBlur(updatedTags);
  };

  const addNewTag = () => {
    if (tagInputValue?.length > 0) {
      const updatedTags = [...(tagsValue || []), tagInputValue];
      onChange && onChange(updatedTags);
      onBlur && onBlur(updatedTags);
      setTagInputValue("");
    }
  };

  const handleOnSubmit = (e) => {
    if (e.key === "Enter") {
      addNewTag();
    }
  };

  return (
    <CustomTextField
      fullWidth
      placeholder={tagsValue?.length === 0 ? placeholder : undefined}
      inputProps={{
        sx: {
          width: "unset",
          flex: 1,
        },
        value: tagInputValue,
      }}
      onChange={(e) => setTagInputValue(e.target.value)}
      onKeyDown={handleOnSubmit}
      onBlur={addNewTag}
      startAdornment={
        <>
          {tagsValue?.map((tag, index) => (
            <CustomChip
              label={tag}
              onDelete={() => handleDelete(index)}
              key={index}
              deleteIcon={<CustomCloseIcon />}
            />
          ))}
        </>
      }
      {...allProps}
    />
  );
}

export default memo(InputTags);
