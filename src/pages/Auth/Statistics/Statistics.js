// MUI
import { Button } from "@mui/material";

// Components
import ChartCard from "./ChartCard/ChartCard";
import TopProductCard from "./TopProductCard/TopProductCard";

// Styles
import classes from "./Statistics.module.scss";

// Assets
import { ReactComponent as DownloadIcon } from "../../../assets/icons/download.svg";

const Statistics = () => {
  return (
    <div className={classes.container}>
      <section className={classes.header}>
        <p>Statistics</p>
        <Button size="small" startIcon={<DownloadIcon />}>
          Download Report
        </Button>
      </section>
      <section>
        <ChartCard
          chartTitle="Total Order"
          chartSubtitle="This section indicate your summary of your Total Order"
          summaryData={["450"]}
        />
        <ChartCard
          chartTitle="Income"
          chartSubtitle="This section shown the Graphs and details of your Net Income"
          summaryData={["$374.0"]}
        />
        <ChartCard
          chartTitle="Product Viewed and Conversion"
          chartSubtitle="See your Product Insight and Conversion to Sales"
          summaryData={["300", "100"]}
          type="productViewed"
        />
        <TopProductCard />
      </section>
    </div>
  );
};

export default Statistics;
