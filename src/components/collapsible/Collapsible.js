import { useState, useRef } from "react";
import classes from "./Collapsible.module.scss";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

const Collapsible = ({ title, children }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const heightRef = useRef();

  const [height, setHeight] = useState();

  const handleToggle = (e) => {
    e.preventDefault();
    setIsExpanded(!isExpanded);
    setHeight(heightRef.current.clientHeight);
  };

  const currentHeight = isExpanded ? height : 0;
  return (
    <div className={classes.containerCollapsible}>
      <div className={classes.cardTitle} onClick={handleToggle}>
        <div>{title}</div>
        <div className={classes.expandIcon}>
          {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
      </div>
      <div
        className={classes.cardCollapse}
        style={{ height: currentHeight + "px" }}
      >
        <div className={classes.cardBody} ref={heightRef}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Collapsible;
