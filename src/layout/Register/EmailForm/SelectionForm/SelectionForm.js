//React
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";

//Material UI
import { Button, Stack } from "@mui/material";
import IconButton from "@mui/material/IconButton";
import FormHelperText from "@mui/material/FormHelperText";
import ArrowBackIosNewIcon from "@mui/icons-material/ArrowBackIosNew";

//Component
import BlueCheckBox from "../../../../components/checkbox/BlueCheckBox/BlueCheckBox";

//CSS
import classes from "./SelectionForm.module.scss";

//Const
import {
  PRODUCT_TYPE_KEYS,
  PRODUCT_TYPE_OPTIONS,
  PRODUCT_TYPE_DESCS,
} from "../../../../constants/signUpConst";

const SelectionForm = (props) => {
  const {
    formState: { errors },
    setValue,
    getValues,
    reset,
    handleSubmit,
  } = useFormContext();
  const { productTypes } = getValues();

  const submitWithNoErrors = (_values, e) => {
    e.preventDefault();
    reset((data) => data, { keepValues: true });
    props.nextHandler();
  };

  const onSubmit = (errors) => {
    if (!errors?.productTypes) {
      reset((data) => data, { keepValues: true });
      props.nextHandler();
    }
  };

  useEffect(() => {
    if (!productTypes) {
      setValue(
        "productTypes",
        PRODUCT_TYPE_OPTIONS.map(() => false)
      );
    }
  }, [setValue, productTypes]);

  return (
    <div className={classes.selectDiv}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <IconButton onClick={() => props.prevHandler()}>
          <ArrowBackIosNewIcon />
        </IconButton>
        <p className={classes.title}>Choose what you&apos;re going to sell</p>
      </Stack>
      {PRODUCT_TYPE_OPTIONS.map((item, idx) => (
        <div key={idx} className={classes.select}>
          <BlueCheckBox
            defaultChecked={productTypes && productTypes[idx]}
            onChange={(e) => {
              setValue(`shop.${PRODUCT_TYPE_KEYS[idx]}`, e.target.checked);
              setValue(`productTypes.${idx}`, e.target.checked, {
                shouldValidate: true,
              });
            }}
          />
          <div className={classes.details}>
            <p className={classes.title}>{item}</p>
            <p className={classes.subtitle}>{PRODUCT_TYPE_DESCS[idx]}</p>
          </div>
        </div>
      ))}
      {/* <div className={classes.select} onClick={() => checkHandler("digital_product")}>
        <BlueCheckBox onChange={() => checkHandler("digital_product")} checked={checked.includes("digital_product")} />
        <div className={classes.details}>
          <p className={classes.title}>Digital Products 📑</p>
          <p className={classes.subtitle}>
            You’ll be able to sell your Digital Products in this section like e
            - book.
          </p>
        </div>
      </div> */}
      {/* <div className={classes.select} onClick={() => checkHandler("tuition")}>
        <BlueCheckBox  onChange={() => checkHandler("tuition")} checked={checked.includes("tuition")} />
        <div className={classes.details}>
          <p className={classes.title}>Online Tuition 🕒</p>
          <p className={classes.subtitle}>
            You’ll be able to sell your Online Tuition in this section.
          </p>
        </div>
      </div> */}
      {errors && errors?.productTypes && errors?.productTypes?.message && (
        <FormHelperText error={Boolean(errors?.productTypes)}>
          {errors?.productTypes?.message}
        </FormHelperText>
      )}
      <div className={classes.nextButtonDiv}>
        <Button
          variant="contained"
          fullWidth
          onClick={handleSubmit(submitWithNoErrors, onSubmit)}
          className={classes.nextButton}
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default SelectionForm;
