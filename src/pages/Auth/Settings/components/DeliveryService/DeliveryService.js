// React
import { memo } from "react";

// Components
import { Grid } from "@mui/material";
import BlueCheckBox from "../../../../../components/checkbox/BlueCheckBox/BlueCheckBox";

// Styles
import classes from "./DeliveryService.module.scss";

const DeliveryService = (props) => {
  const { item, idx, handleDeliveryService } = props;

  return (
    <div className={classes.container}>
      <div className={classes.checkboxCompany}>
        <BlueCheckBox
          checked={item.checked}
          readOnly
          // onChange={(e) => handleDeliveryCompany(e, idx)}
        />
      </div>
      <div>
        <img
          className={classes.companyLogo}
          src={item?.logo_pic}
          alt="company logo"
        />
      </div>
      <div className={classes.serviceContainer}>
        <p className={classes.companyName}>{item?.name}</p>
        <p className={classes.serviceType}>Services</p>
        <Grid container spacing={1}>
          {item.services?.map((value, index) => (
            <Grid item key={index} md={6}>
              <label className={classes.serviceOptions}>
                <BlueCheckBox
                  className={classes.serviceCheckbox}
                  checked={value.checked}
                  onChange={(e) =>
                    handleDeliveryService(
                      e,
                      idx,
                      index,
                      value.id,
                      value.excluded_delivery_service_id
                    )
                  }
                />
                <span className={classes.serviceName}>{value?.name}</span>
              </label>
            </Grid>
          ))}
        </Grid>
      </div>
    </div>
  );
};

export default memo(DeliveryService);
