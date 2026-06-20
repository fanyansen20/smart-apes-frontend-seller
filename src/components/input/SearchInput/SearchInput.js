//React
import { useState } from "react";

//Material UI
import { InputBase, IconButton } from "@mui/material";
import { Search } from "@mui/icons-material";

//CSS
import classes from "./SearchInput.module.scss";

const SearchInput = (props) => {
  const [searchInput, setSearchInput] = useState("");

  const inputChangeHandler = (event) => {
    setSearchInput(event.target.value);
  };

  return (
    <div className={classes.searchInputDiv}>
      <form autoComplete="off">
        <InputBase
          className={classes.searchInput}
          placeholder={props.placeholder}
          value={searchInput}
          onChange={inputChangeHandler}
          inputProps={{ "aria-label": "search for product" }}
        />
        <IconButton
          className={classes.searchInputButton}
          type="button"
          aria-label="search"
        >
          <Search />
        </IconButton>
      </form>
    </div>
  );
};

export default SearchInput;
