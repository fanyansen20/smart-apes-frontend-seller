import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../../helper/rtlTestUtil";
import DisputeItem from "./DisputeItem";

import {
  DUMMY_REFUND_INITIATED_ORDER,
  DUMMY_REFUND_ISSUED_ORDER,
  DUMMY_REFUND_REJECTED_ORDER,
} from "./DisputeItemTest.data";

describe("Dispute item component test", () => {
  test("render dispute item component", () => {
    renderWithProviders(<DisputeItem />);
    const element = screen.getByTestId("dispute-item-container");
    expect(element).toBeInTheDocument();
  });

  test("render correct elements in REFUND INITIATED status", () => {
    renderWithProviders(
      <DisputeItem disputeOrder={DUMMY_REFUND_INITIATED_ORDER} />
    );

    const btnAction = screen.getByTestId("btn-take-action");
    expect(btnAction).toBeInTheDocument();

    const btnOrderHistory = screen.getByTestId("btn-order-history");
    expect(btnOrderHistory).toBeInTheDocument();
  });

  test("render correct elements in REFUND ISSUED status", () => {
    renderWithProviders(
      <DisputeItem disputeOrder={DUMMY_REFUND_ISSUED_ORDER} />
    );

    const btnAction = screen.queryByTestId("btn-take-action");
    expect(btnAction).not.toBeInTheDocument();

    const btnOrderHistory = screen.getByTestId("btn-order-history");
    expect(btnOrderHistory).toBeInTheDocument();
  });

  test("render correct elements in REFUND REJECTED status", () => {
    renderWithProviders(
      <DisputeItem disputeOrder={DUMMY_REFUND_REJECTED_ORDER} />
    );

    const btnAction = screen.queryByTestId("btn-take-action");
    expect(btnAction).not.toBeInTheDocument();

    const btnOrderHistory = screen.getByTestId("btn-order-history");
    expect(btnOrderHistory).toBeInTheDocument();
  });
});
