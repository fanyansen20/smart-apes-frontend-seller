import React, { memo, useEffect, useRef } from "react";
import { FormHelperText } from "@mui/material";
import SunEditor from "suneditor-react";
import "suneditor/dist/css/suneditor.min.css";
import "./style.scss";

function SunEditorReact({
  setOptions,
  error,
  helperText,
  defaultValue,
  buttonList,
  ...otherProps
}) {
  const editor = useRef();

  useEffect(() => {
    if (
      document.getElementsByClassName("se-wrapper-wysiwyg")[0]?.innerHTML ===
        "<p><br></p>" &&
      defaultValue
    ) {
      document.getElementsByClassName("se-wrapper-wysiwyg")[0].innerHTML =
        defaultValue;
    }
  }, [defaultValue]);

  // The sunEditor parameter will be set to the core suneditor instance when this function is called
  const getSunEditorInstance = (sunEditor) => {
    editor.current = sunEditor;
  };

  const defaultButtonList = [
    ["undo", "redo"],
    ["font", "fontSize"],
    ["paragraphStyle", "blockquote"],
    ["bold", "underline", "italic", "strike", "subscript", "superscript"],
    ["fontColor", "hiliteColor"],
    ["align", "list", "lineHeight"],
    ["outdent", "indent"],
    ["table", "horizontalRule", "link", "image"],
    ["fullScreen", "showBlocks", "codeView"],
    ["preview", "print"],
    ["removeFormat"],
  ];

  return (
    <>
      <SunEditor
        getSunEditorInstance={getSunEditorInstance}
        setOptions={{
          height: 200,
          buttonList: buttonList ?? defaultButtonList,
          ...setOptions,
        }}
        {...otherProps}
      />
      {error && helperText && (
        <FormHelperText
          sx={{ marginLeft: 1, fontSize: 13 }}
          error={Boolean(error)}
        >
          {helperText}
        </FormHelperText>
      )}
    </>
  );
}

export default memo(SunEditorReact);
