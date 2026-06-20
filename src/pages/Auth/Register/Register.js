//React
import { useState } from "react";

//Layout
import RegisterSelection from "../../../layout/Register/RegisterSelection/RegisterSelection";
import EmailForm from "../../../layout/Register/EmailForm/EmailForm";

//CSS
import classes from "./Register.module.scss";

const Register = () => {
  const [selected, setSelected] = useState("email");

  const selectHandler = (select) => {
    setSelected(select);
  };
  return (
    <div className={classes.container}>
      <div className={classes.leftDiv}></div>
      <div className={classes.rightDiv}>
        {!selected && <RegisterSelection selectHandler={selectHandler} />}
        {selected === "email" && (
          <EmailForm unselect={() => setSelected(null)} />
        )}
      </div>
    </div>
  );
};

export default Register;
