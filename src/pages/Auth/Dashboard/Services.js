import {
  createElementFromHTML,
  div,
  render,
  updateDomStyle,
} from "../../../utils/chartTooltipUtils";
import IncreasedIcon from "../../../assets/icons/IncreasedIcon.svg";
import DecreasedIcon from "../../../assets/icons/DecreasedIcon.svg";
import IncreasedStrokeIcon from "../../../assets/icons/IncreasedStrokeIcon.svg";
import DecreasedStrokeIcon from "../../../assets/icons/DecreasedStrokeIcon.svg";

export function customTooltipDesign(tooltipModel) {
  const tooltipEl =
    document.getElementById("chartjs-tooltip") ||
    createElementFromHTML(
      render(
        div({
          id: "chartjs-tooltip",
          children: div({
            style: {
              color: "black",
              "background-color": "white",
              border: "2px solid #EBEBEB",
              "box-shadow": "0px 2px 4px rgba(0, 0, 0, 0.1)",
              "border-radius": "15px !important",
              "min-width": "200px",
              padding: "16px 20px",
            },
            children: "",
          }),
        })
      )
    );

  // Create element on first render
  if (!document.getElementById("chartjs-tooltip")) {
    document.body.appendChild(tooltipEl);
  }

  // Hide if no tooltip
  if (tooltipModel.tooltip.opacity === 0) {
    updateDomStyle(tooltipEl, {
      opacity: "0",
    });
    return;
  }

  // Set caret Position
  tooltipEl.classList.remove("above", "below", "no-transform");
  if (tooltipModel.tooltip.yAlign) {
    tooltipEl.classList.add(tooltipModel.tooltip.yAlign);
  } else {
    tooltipEl.classList.add("no-transform");
  }

  // Set Text
  if (tooltipModel.tooltip.body) {
    const dataPoint = tooltipModel.tooltip.dataPoints[0];
    if (!dataPoint) return;

    const headerElement = div({
      children: "Income",
      style: {
        display: "flex",
        "font-family": "Poppins",
        "font-style": "normal",
        "font-weight": "Bold",
        "line-height": "12px",
        "margin-bottom": "8px",
      },
    });

    const bodyElements = div({
      style: {
        display: "flex",
        "justify-content": "space-between",
      },
      children: [
        div({
          style: {
            display: "flex",
            "align-items": "center",
            gap: "10px",
            "margin-bottom": "12px",
          },
          children: [
            `<img src=${
              dataPoint.raw?.different >= 0 ? IncreasedIcon : DecreasedIcon
            } width="20" height="20" />`,
            div({
              style: {
                "font-family": "Poppins",
                "font-style": "normal",
                "font-weight": "600",
                "font-size": "15px",
                "line-height": "22px",
              },
              children: dataPoint.raw?.income_string,
            }),
            div({
              style: {
                display: "flex",
                "font-family": "Poppins",
                "font-style": "normal",
                "font-weight": "600",
                color: "#FFFFFF",
                padding: "0 0.4vw",
                gap: "10px",
                "align-items": "center",
                "background-color": "#4df4a0",
                "border-radius": "4px",
              },
              children: `<img src=${
                dataPoint.raw?.different >= 0
                  ? IncreasedStrokeIcon
                  : DecreasedStrokeIcon
              } width="20" height="20" /> <p>${
                dataPoint.raw?.percent_change || 0
              }</p>`,
            }),
          ],
        }),
      ],
    });

    const footerElement = div({
      style: {
        "font-family": "Poppins",
        "font-style": "normal",
        "font-weight": "600",
        "font-size": "12px",
        "line-height": "9px",
        color: "#AFAFAF",
      },
      children: dataPoint.raw?.month_year_long_date,
    });

    const tooltipElement = div({
      children: [headerElement, bodyElements, footerElement],
    });

    const root = tooltipEl.children[0];
    root.innerHTML = render(tooltipElement);
  }
  const position = this.chart.canvas.getBoundingClientRect();

  updateDomStyle(tooltipEl, {
    opacity: "1",
    position: "absolute",
    "pointer-events": "none",
    left:
      position.left +
      window.pageXOffset +
      tooltipModel.tooltip.caretX -
      tooltipEl.computedStyleMap().size / 3.25 +
      "px",
    top:
      position.top +
      window.pageYOffset +
      tooltipModel.tooltip.caretY +
      10 +
      "px",
    "font-family": tooltipModel.tooltip._bodyFontFamily,
    "font-size": tooltipModel.tooltip.bodyFontSize + "px",
    "font-style": tooltipModel.tooltip._bodyFontStyle,
    padding:
      tooltipModel.tooltip.yPadding +
      "px " +
      tooltipModel.tooltip.xPadding +
      "px",
  });
}
