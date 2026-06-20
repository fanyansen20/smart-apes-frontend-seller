import React, { memo, useState, useMemo, useCallback, useEffect } from "react";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import OutlinedInput from "@mui/material/OutlinedInput";
import LabelInput from "../../components/input/LabelInput";
import { Grid, Typography, Stack, Paper } from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import ListItemText from "@mui/material/ListItemText";
import ListItemIcon from "@mui/material/ListItemIcon";
import CircularProgress from "@mui/material/CircularProgress";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import "./style.scss";

function SelectInput(props) {
  const {
    itemValues,
    labelSelect,
    placeholder,
    nestedMenu,
    id,
    onOpen,
    onClose,
    onChange,
    name,
    defaultValue,
    loading,
    error,
    helperText,
    multipleSelectNested,
    maxSelected,
    multipleValue,
    multipleLabel,
    reset,
    stopReset,
    ...allProps
  } = props;

  const values = useMemo(
    () =>
      (itemValues?.length > 0 &&
        itemValues.map((item) => ({
          ...item,
          mainParent: true,
          activeMenuId: 1,
        }))) ||
      [],
    [itemValues]
  );

  const [activeMenu, setActiveMenu] = useState([values]);
  const [selectedValue, setSelectedValue] = useState([]);
  const [selectedMenuLabel, setSelectedMenuLabel] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (reset && stopReset) {
      setActiveMenu([values]);
      stopReset();
    }
  }, [reset, values, stopReset]);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (onClose) {
      onClose();
    }
  }, [setOpen, onClose]);

  const handleOpen = useCallback(() => {
    setOpen(true);
    if (onOpen) {
      onOpen();
    }
  }, [setOpen, onOpen]);

  const handleMenuClick = useCallback(
    (item, action) => {
      const { activeMenuId, children, label, value, id, display_string, name } =
        item;
      const currentActiveMenu = activeMenu.filter(
        (_item, idx) => idx < activeMenuId
      );
      const currentSelectedValue = selectedValue.filter(
        (_item, idx) => idx < activeMenuId
      );
      const currentSelectedMenuLabel = selectedMenuLabel.filter(
        (_item, idx) => idx < activeMenuId
      );

      currentSelectedValue.splice(activeMenuId - 1, 1, value || id);
      currentSelectedMenuLabel.splice(
        activeMenuId - 1,
        1,
        label || display_string
      );

      if (
        nestedMenu &&
        (!children || children?.length === 0) &&
        activeMenuId === currentSelectedMenuLabel.length &&
        action === "onClick"
      ) {
        handleClose();
        if (currentSelectedValue.length === activeMenu.length && onChange) {
          const menu = {
            target: {
              name,
              item,
              value: currentSelectedValue[currentSelectedValue.length - 1],
              nestedLabel:
                currentSelectedMenuLabel.length > 1
                  ? currentSelectedMenuLabel.join(" > ")
                  : currentSelectedMenuLabel[0],
              label: [],
            },
          };

          if (multipleSelectNested) {
            if (
              !multipleLabel?.includes(label || name) &&
              multipleLabel?.length < maxSelected
            ) {
              const currentMultipleLabel = [
                ...(multipleLabel || []),
                label || name,
              ];
              const currentMultipleValue = [
                ...(multipleValue || []),
                currentSelectedValue[currentSelectedValue.length - 1],
              ];

              menu.target.value = currentMultipleValue;
              menu.target.label = currentMultipleLabel;
            } else {
              const currentMultipleLabel = multipleLabel?.filter(
                (item) => item !== (label || name)
              );
              const currentMultipleValue = multipleValue?.filter(
                (item) =>
                  item !== currentSelectedValue[currentSelectedValue.length - 1]
              );

              menu.target.value = currentMultipleValue;
              menu.target.label = currentMultipleLabel;
            }
          } else {
            setSelectedValue([...currentSelectedValue]);
            setSelectedMenuLabel([...currentSelectedMenuLabel]);
          }
          onChange(menu);
        } else {
          setSelectedValue([...currentSelectedValue]);
          setSelectedMenuLabel([...currentSelectedMenuLabel]);
        }
      }

      if (nestedMenu && children) {
        const currentChildMenu = children.map((item) => ({
          ...item,
          activeMenuId: activeMenuId + 1,
        }));
        setActiveMenu([...currentActiveMenu, currentChildMenu]);
        setSelectedValue([...currentSelectedValue]);
        setSelectedMenuLabel([...currentSelectedMenuLabel]);
      }
    },
    [
      activeMenu,
      selectedMenuLabel,
      nestedMenu,
      handleClose,
      selectedValue,
      onChange,
      multipleSelectNested,
      maxSelected,
      multipleLabel,
      multipleValue,
    ]
  );

  const nestedMenuList = useMemo(() => {
    const gridItemSize = Math.floor(12 / activeMenu.length);

    const renderListItemText = (item) => {
      const renderText = (
        <Typography className={multipleSelectNested && "menu-checkbox-text"}>
          {item.label || item.display_string}
        </Typography>
      );
      if (
        (!item.children || item.children?.length === 0) &&
        multipleSelectNested
      ) {
        return (
          <Stack direction="row" alignItems="center">
            <Checkbox
              sx={{
                width: "36px",
                height: "36px",
                "&.Mui-checked": {
                  color: "#7E54F1",
                },
              }}
              size="small"
              inputProps={{ "aria-label": "controlled" }}
              checked={
                item.label ||
                selectedMenuLabel.includes(item.display_string) ||
                multipleLabel?.includes(item.name)
              }
            />
            {renderText}
          </Stack>
        );
      }
      return renderText;
    };

    return (
      <Grid container>
        {activeMenu.map((valueMenu, activeMenuIdx) => (
          <Grid
            item
            key={activeMenuIdx}
            classes={{
              root: "nested-menu-block",
            }}
            className="nested-menu-block"
            md={gridItemSize}
          >
            {valueMenu.map((item, valueMenuIdx) => (
              <MenuItem
                key={valueMenuIdx}
                className="select-menu-item"
                sx={
                  (!item.children || item.children?.length === 0) &&
                  multipleSelectNested && {
                    paddingLeft: "8px",
                    paddingTop: 0,
                    paddingBottom: 0,
                  }
                }
                value={item.value || item.id}
                selected={
                  item.label ||
                  selectedMenuLabel.includes(item.display_string) ||
                  ((!item.children || item.children?.length === 0) &&
                    multipleLabel?.includes(item.name))
                }
                onMouseOver={() => open && handleMenuClick(item)}
                onClick={() => handleMenuClick(item, "onClick")}
              >
                <ListItemText>{renderListItemText(item)}</ListItemText>
                {item.children && item.children.length > 0 && (
                  <ListItemIcon>
                    <KeyboardArrowRightIcon fontSize="small" />
                  </ListItemIcon>
                )}
              </MenuItem>
            ))}
          </Grid>
        ))}
      </Grid>
    );
  }, [
    activeMenu,
    handleMenuClick,
    selectedMenuLabel,
    open,
    multipleSelectNested,
    multipleLabel,
  ]);

  return (
    <Stack direction="column">
      {labelSelect && <LabelInput id={id} value={labelSelect} />}
      {multipleSelectNested && (
        <Paper variant="outlined">{nestedMenuList}</Paper>
      )}
      {!multipleSelectNested && (
        <FormControl className="elect-form-control" size="small" id={name}>
          <Select
            {...allProps}
            name={name}
            open={open}
            className={`${allProps?.className ?? ""} select-input`}
            onClose={() => {
              handleClose();
            }}
            onOpen={handleOpen}
            input={<OutlinedInput />}
            renderValue={(selected) => {
              if (!defaultValue) {
                return (
                  <Typography className="placeholder-text">
                    {placeholder}
                  </Typography>
                );
              }

              if (nestedMenu && selectedMenuLabel.length > 0 && defaultValue) {
                return selectedMenuLabel.length > 1
                  ? selectedMenuLabel.join(" > ")
                  : selectedMenuLabel[0];
              }

              if (nestedMenu && defaultValue) {
                return defaultValue;
              }

              if (!nestedMenu) {
                const valuesItem = values.map((item) => item.value || item.id);
                return (
                  <Stack direction="row" alignItems="center">
                    {values[valuesItem.indexOf(selected || defaultValue)]
                      ?.iconSrc && (
                      <img
                        loading="lazy"
                        className="selected-img-option"
                        src={
                          values[valuesItem.indexOf(selected || defaultValue)]
                            ?.iconSrc
                        }
                        alt={
                          values[valuesItem.indexOf(selected || defaultValue)]
                            ?.label
                        }
                      />
                    )}
                    {values[valuesItem.indexOf(selected || defaultValue)]
                      ?.label || defaultValue}
                  </Stack>
                );
              }
            }}
            MenuProps={{
              PaperProps: {
                sx: {
                  maxHeight: 280,
                  "::-webkit-scrollbar": {
                    width: 8,
                  },
                  "::-webkit-scrollbar-thumb": {
                    background: "rgb(218, 218, 218)",
                    borderRadius: "4px",
                  },
                  "::-webkit-scrollbar-track": {
                    background: "#FFFFFF",
                  },
                },
              },
              classes: {
                paper: name,
              },
            }}
            displayEmpty
            error={error}
          >
            {loading && (
              <Stack alignItems="center">
                <CircularProgress
                  sx={{
                    margin: "9px 0",
                    color: "gray",
                  }}
                  size={25}
                />
              </Stack>
            )}
            {!loading && (!values || values?.length === 0) && (
              <Typography
                sx={{
                  textAlign: "center",
                  fontSize: 15,
                  margin: "9px 0",
                  color: "gray",
                }}
              >
                Data is not available
              </Typography>
            )}
            {!loading && nestedMenu && nestedMenuList}
            {!loading &&
              !nestedMenu &&
              values.map((item, index) => (
                <MenuItem
                  key={index}
                  className={`${
                    item?.iconSrc && "menu-list-img"
                  } select-menu-item`}
                  value={item.value || item.id}
                  name={name}
                  onClick={() => {
                    const { value, label } = item;
                    const e = {
                      target: {
                        value,
                        label,
                      },
                    };
                    onChange(e);
                  }}
                >
                  {item?.iconSrc && (
                    <img
                      loading="lazy"
                      src={item?.iconSrc}
                      alt={item.label || item.display_string}
                    />
                  )}
                  {item.label || item.display_string}
                </MenuItem>
              ))}
          </Select>
          {error && helperText && (
            <FormHelperText
              sx={{
                marginLeft: 1,
              }}
              error={Boolean(error)}
            >
              {helperText}
            </FormHelperText>
          )}
        </FormControl>
      )}
    </Stack>
  );
}

export default memo(SelectInput);
