// React
import { useRef, useState } from "react";

// Chart js
import Chart from "chart.js/auto";
import { CategoryScale, Tooltip } from "chart.js";
import { Line } from "react-chartjs-2";

// Helper
import { isEqual } from "lodash";

// MUI
import {
  Menu,
  MenuItem,
  Button,
  Tooltip as MaterialTooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

// Style
import classes from "./ChartCard.module.scss";

// Assets
import { ReactComponent as ArrowUpIcon } from "../../../../assets/icons/IncreasedIcon.svg";
import { ReactComponent as ArrowDownIcon } from "../../../../assets/icons/DecreasedIcon.svg";
import { ReactComponent as StrokeUpIcon } from "../../../../assets/icons/increased-stroke.svg";
import { ReactComponent as StrokeDownIcon } from "../../../../assets/icons/decreased-stroke.svg";
import { ReactComponent as InfoIcon } from "../../../../assets/icons/info-circle.svg";

// Constant
const DATE_RANGE = [
  { label: "Last 7 Days", query: "last7days" },
  { label: "Last 2 Weeks", query: "last2weeks" },
  { label: "Last 1 Months", query: "last1months" },
  { label: "Last 3 Months", query: "last3months" },
  { label: "Last 6 Months", query: "last6months" },
  { label: "Last 1 Year", query: "last1year" },
];

// Init chart
Chart.register(CategoryScale, Tooltip);

const ChartCard = ({ chartTitle, chartSubtitle, summaryData, type }) => {
  // Chart state
  //remove this eslint ignore after data is already available
  //eslint-disable-next-line
  const [chartData, setChartData] = useState([
    {
      label: "Mon",
      value: 1500,
      date: "Monday, 5 June 2023",
      remark: {
        status: "",
        percentage: "",
      },
    },
    {
      label: "Tue",
      value: 100,
      date: "Tuesday, 6 June 2023",
      remark: {
        status: "DOWN",
        percentage: "50%",
      },
    },
    {
      label: "Wed",
      value: 200,
      date: "Wednesday, 7 June 2023",
      remark: {
        status: "UP",
        percentage: "50%",
      },
    },
    {
      label: "Thu",
      value: 300,
      date: "Thursday, 8 June 2023",
      remark: {
        status: "UP",
        percentage: "50%",
      },
    },
    {
      label: "Fri",
      value: 400,
      date: "Friday, 9 June 2023",
      remark: {
        status: "UP",
        percentage: "50%",
      },
    },
    {
      label: "Sat",
      value: 500,
      date: "Saturday, 10 June 2023",
      remark: {
        status: "UP",
        percentage: "50%",
      },
    },
    {
      label: "Sun",
      value: 600,
      date: "Sunday, 11 June 2023",
      remark: {
        status: "UP",
        percentage: "50%",
      },
    },
  ]);
  const chartRef = useRef(null);
  const [tooltip, setTooltip] = useState({
    opacity: 0,
    top: 0,
    left: 0,
    date: "",
    value: "",
    status: "",
    percentage: "",
  });

  // Date dropdown state
  const [selectedRange, setSelectedRange] = useState({
    label: "Last 7 Days",
    query: "last7days",
  });
  const [anchorDateRange, setAnchorDateRange] = useState(null);
  const openDateRange = Boolean(anchorDateRange);
  const handleOpenDateRange = (event) => {
    setAnchorDateRange(event.currentTarget);
  };
  const handleCloseDateRange = () => {
    setAnchorDateRange(null);
  };
  const handleChangeDataRange = (item) => {
    setSelectedRange(item);
    handleCloseDateRange();
  };

  // Chart data
  const chartDataConfig = {
    datasets: [
      {
        data: chartData,
        borderColor: "#6FF5D5",
        backgroundColor: "#6FF5D5",
        parsing: {
          xAxisKey: "label",
          yAxisKey: "value",
        },
      },
    ],
  };

  // Chart config
  const chartOptions = {
    tooltips: true,
    responsive: true,
    tension: 0.3,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: false,
        position: "nearest",
        external: (context) => {
          const tooltipModel = context.tooltip;
          if (!chartRef || !chartRef.current) return;

          if (tooltipModel.opacity === 0) {
            if (tooltip.opacity !== 0)
              setTooltip((prev) => ({ ...prev, opacity: 0 }));
            return;
          }
          const currentIndex = tooltipModel?.dataPoints[0]?.dataIndex;
          const newTooltipData = {
            opacity: 1,
            left:
              currentIndex ===
              tooltipModel.dataPoints[0].dataset?.data.length - 1
                ? tooltipModel.caretX - 100
                : tooltipModel.caretX,
            top: tooltipModel.caretY + 30,
            date: tooltipModel.dataPoints[0].dataset?.data[currentIndex]?.date,
            value: tooltipModel.dataPoints[0].formattedValue,
            status:
              tooltipModel.dataPoints[0].dataset?.data[currentIndex]?.remark
                ?.status,
            percentage:
              tooltipModel.dataPoints[0].dataset?.data[currentIndex]?.remark
                ?.percentage,
          };
          if (!isEqual(tooltip, newTooltipData)) setTooltip(newTooltipData);
          // console.log(tooltipModel, "model");
        },
      },
    },
  };

  return (
    <div className={classes.container}>
      <section className={classes.header}>
        <div>
          <h3>{chartTitle}</h3>
          <h5>{chartSubtitle}</h5>
        </div>
        <div>
          <Button
            onClick={handleOpenDateRange}
            size="small"
            endIcon={<ExpandMoreIcon />}
          >
            {selectedRange.label}
          </Button>
          <Menu
            anchorEl={anchorDateRange}
            open={openDateRange}
            onClose={handleCloseDateRange}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            MenuListProps={{ sx: { py: 0 } }}
          >
            {DATE_RANGE.map((item, index) => (
              <MenuItem
                onClick={() => handleChangeDataRange(item)}
                key={index}
                divider={index !== DATE_RANGE.length - 1}
              >
                <p className={classes.menuItem}>{item.label}</p>
              </MenuItem>
            ))}
          </Menu>
        </div>
      </section>
      <section className={classes.summary}>
        {type === "productViewed" ? (
          <>
            <div className={classes.summaryCard}>
              <div className={classes.summaryHeader}>
                <p>Product Reviewed</p>
                <MaterialTooltip
                  arrow
                  title="This information indicate how much user view your products"
                >
                  <InfoIcon />
                </MaterialTooltip>
              </div>
              <p className={classes.summaryContent}>300</p>
              <p className={classes.summaryDesc}>from {selectedRange.label}</p>
            </div>
            <div className={classes.summaryCard}>
              <div className={classes.summaryHeader}>
                <p>Conversion Product</p>
                <MaterialTooltip
                  arrow
                  title="Conversion means how much user view and checkout your product at the same time"
                >
                  <InfoIcon />
                </MaterialTooltip>
              </div>
              <p className={classes.summaryContent}>100</p>
              <p className={classes.summaryDesc}>from {selectedRange.label}</p>
            </div>
          </>
        ) : (
          summaryData.length &&
          summaryData.map((item, index) => (
            <div key={index} className={classes.summaryCard}>
              <p className={classes.summaryContent}>{item}</p>
              <p className={classes.summaryDesc}>from {selectedRange.label}</p>
            </div>
          ))
        )}
      </section>
      <section className={classes.chartContainer}>
        <Line data={chartDataConfig} options={chartOptions} ref={chartRef} />
        <div
          className={classes.customTooltip}
          style={{
            position: "absolute",
            top: tooltip.top,
            left: tooltip.left,
            opacity: tooltip.opacity,
          }}
        >
          <p className={classes.tooltipTitle}>{chartTitle} </p>
          {!tooltip.status ? (
            <div className={classes.valueContainer}>
              <p className={classes.tooltipValue}>{tooltip.value} </p>
            </div>
          ) : (
            <div className={classes.valueContainer}>
              {tooltip.status === "UP" ? <ArrowUpIcon /> : <ArrowDownIcon />}
              <p className={classes.tooltipValue}>{tooltip.value}</p>
              <div
                className={
                  tooltip.status === "UP"
                    ? classes.percentageUp
                    : classes.percentageDown
                }
              >
                {tooltip.status === "UP" ? (
                  <StrokeUpIcon />
                ) : (
                  <StrokeDownIcon />
                )}
                <p>100%</p>
              </div>
            </div>
          )}
          <p className={classes.tooltipDate}>{tooltip.date} </p>
        </div>
      </section>
    </div>
  );
};

export default ChartCard;
