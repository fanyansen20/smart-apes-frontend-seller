import { render, screen } from "@testing-library/react";
import LinearProgressBar from "./index";

// Test
it("1. Handle null progress value", () => {
  render(<LinearProgressBar value={null} />);

  const progress = screen.getByTestId("progress-value");

  expect(progress.textContent).toBe("0%");
});

it("2. Existed progress value match with component value props", () => {
  render(<LinearProgressBar value={70} />);

  const progress = screen.getByTestId("progress-value");

  expect(progress.textContent).toBe("70%");
});
