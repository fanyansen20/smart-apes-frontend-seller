import { render, screen } from "@testing-library/react";
import LoadingAnimation from "./index";

// Test
it("1. Circular Progress should be rendered", () => {
  render(<LoadingAnimation />);

  const component = screen.getByTestId("circular-progress-component");

  expect(component).toBeInTheDocument();
});
