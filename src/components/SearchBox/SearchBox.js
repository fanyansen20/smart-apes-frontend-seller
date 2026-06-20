import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import { IconButton, InputAdornment, TextField } from "@mui/material";
import classes from "./SearchBox.module.scss";

const SearchBox = ({ clearSearch, ...searchBoxProps }) => {
  return (
    <TextField
      size="small"
      {...searchBoxProps}
      className={classes.searchBox}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            {searchBoxProps?.value ? (
              <IconButton onClick={clearSearch}>
                <CloseIcon />
              </IconButton>
            ) : (
              <SearchIcon />
            )}
          </InputAdornment>
        ),
      }}
    />
  );
};

export default SearchBox;
