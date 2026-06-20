import classes from "./BlueCheckBox.module.scss";

const BlueCheckBox = (props) => {
  return (
    <input {...props} type="checkbox" className={classes.checkBox}></input>
  );
};

export default BlueCheckBox;
