import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import classes from "./CardForm.module.scss";
import { memo } from "react";
import { Grid } from "@mui/material";

const CardForm = (props) => {
  const { label, Content, borderless } = props;
  const borderlessStyle = { border: "none", boxShadow: "none" };

  return (
    <Card
      sx={borderless && { ...borderlessStyle }}
      variant="outlined"
      className={classes.cardFrom}
    >
      <CardContent className={classes.cardFormContent}>
        <Grid container spacing={4}>
          <Grid item md="3">
            {label &&
              label.map((data, index) => (
                <div key={index}>
                  <h4 className={classes.cardTitle}>{data.title}</h4>
                  <p className={classes.cardDescription}>{data.description}</p>
                </div>
              ))}
          </Grid>
          <Grid item md="9">
            <Content />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default memo(CardForm);
