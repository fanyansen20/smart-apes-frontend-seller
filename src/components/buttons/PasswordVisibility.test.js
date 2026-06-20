import { render, screen } from "@testing-library/react";
import PasswordVisibility from "./PasswordVisibility";

// Test
it("1. Visible icon rendered when visible prop is true", () => {
  render(<PasswordVisibility visible={true} />);

  const component = screen.getByTestId("visible-on-icon");

  expect(component).toBeInTheDocument();
});

it("2. Invisible icon rendered when visible prop is false", () => {
  render(<PasswordVisibility visible={false} />);

  const component = screen.getByTestId("visible-off-icon");

  expect(component).toBeInTheDocument();
});
