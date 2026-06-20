//React
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

//Components
import UserForm from "./UserForm/UserForm";
import AuthenticationSuccess from "../AuthenticationSuccess/AuthenticationSuccess";
// import SelectionForm from "./SelectionForm/SelectionForm";
import ShopForm from "./ShopForm/ShopForm";
import { signUpSchema } from "./validationSchema";
import TermsOfServices from "./TermsOfServices/TermsOfServices";
import { Box } from "@mui/material";

const EmailForm = (props) => {
  const [step, setStep] = useState(0);

  const signUpForm = useForm({
    mode: "all",
    defaultValues: {
      shop: {
        is_selling_physical_product: false,
        is_selling_digital_product: false,
        is_selling_tuition: false,
        is_selling_course: false,
      },
    },
    resolver: yupResolver(signUpSchema),
  });

  const nextHandler = () => {
    setStep(step + 1);
  };

  const prevHandler = () => {
    if (step === 0) {
      props.unselect();
    } else {
      setStep(step - 1);
    }
  };

  return (
    <FormProvider {...signUpForm}>
      <Box display={(step !== 0 && "none") || "contents"}>
        <UserForm nextHandler={nextHandler} prevHandler={prevHandler} />
      </Box>
      {/* <Box display={(step !== 1 && "none") || "contents"}>
        <SelectionForm nextHandler={nextHandler} prevHandler={prevHandler} />
      </Box> */}
      <Box
        display={(step !== 1 && "none") || "contents"}
        component={step === 1 && "ShopForm"}
      >
        <ShopForm nextHandler={nextHandler} prevHandler={prevHandler} />
      </Box>
      <Box display={(step !== 2 && "none") || "contents"}>
        <TermsOfServices nextHandler={nextHandler} prevHandler={prevHandler} />
      </Box>
      <Box display={(step !== 3 && "none") || "contents"}>
        <AuthenticationSuccess step={step} />
      </Box>
    </FormProvider>
  );
};

export default EmailForm;
