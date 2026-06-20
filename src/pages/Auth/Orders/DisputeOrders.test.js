import "@testing-library/jest-dom";
import { screen, waitFor } from "@testing-library/react";
import { rest } from "msw";
import { setupServer } from "msw/node";
import { renderWithProviders } from "../../../helper/rtlTestUtil";
import DisputeOrders from "./DisputeOrders";

// Setup mock service worker
const handlers = [
  rest.get("/disputed-orders", (req, res, ctx) => {
    return res(ctx.status(200));
  }),
];

const server = setupServer(...handlers);

describe("Dispute Orders component", () => {
  beforeAll(() => server.listen());
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  test("Render correct dispute orders page", () => {
    renderWithProviders(<DisputeOrders />);
    const element = screen.getByTestId("dispute-page-title");

    expect(element).toBeInTheDocument();
  });

  test("Render no dispute order illustration if no dispute orders", async () => {
    server.use(
      rest.get("/disputed-orders", (req, res, ctx) => {
        return res(
          ctx.json({
            limit: "10",
            page: "1",
            totalPages: 1,
            totalResults: 6,
            results: [],
          }),
          ctx.status(200)
        );
      })
    );
    renderWithProviders(<DisputeOrders />);

    await waitFor(() =>
      expect(screen.getByTestId("no-dispute-item")).toBeInTheDocument()
    );
  });

  // TODO: Find solution for msw without calling real api

  // test("Render dispute item if there are dispute orders", async () => {
  //   server.use(
  //     rest.get(
  //       "/disputed-orders?shopId=b73f1094-8422-481b-8d93-165119d0bfce",
  //       (req, res, ctx) => {
  //         return res(
  //           ctx.json({
  //             limit: "10",
  //             page: "1",
  //             totalPages: 1,
  //             totalResults: 6,
  //             results: [
  //               {
  //                 id: "9df96bab-45f5-4b5c-9d49-67fff943dcb7",
  //                 buyerName: "Redian Grip Principle",
  //                 complaintReason: "Items damaged because of seller or courier",
  //                 createdAt: "2024-02-19T01:42:58.656Z",
  //                 histories: [
  //                   {
  //                     createdAt: "2024-02-19T01:42:58.656Z",
  //                     name: "INITIATE_COMPLAIN",
  //                     text: "Buyer start complain this order with Order No. ORD-SG-20240219-0002",
  //                     attachments: [
  //                       {
  //                         type: "image",
  //                         url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/ComplainOrderUseCase/image/ea25d9b8-0e9a-44a8-99c9-7dc7d8e65130.jpg",
  //                       },
  //                     ],
  //                     orderReferenceCode: "ORD-SG-20240219-0002",
  //                     reason: "Items damaged because of seller or courier",
  //                   },
  //                 ],
  //                 items: [
  //                   {
  //                     imageUrl:
  //                       "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/seed/products/500/ade7b41e-121c-4238-b050-08d1e28a58cb.webp",
  //                     name: "Google Nest Mini",
  //                     quantity: 1,
  //                     unitPrice: "S$250.00",
  //                   },
  //                 ],
  //                 orderReferenceCode: "ORD-SG-20240219-0002",
  //                 refundAmount: {
  //                   deliveryFee: "S$7.00",
  //                   totalItemPrice: "S$250.00",
  //                 },
  //                 shopName: "Pacocha - Daugherty",
  //                 status: "REFUND_INITIATED",
  //               },
  //             ],
  //           }),
  //           ctx.status(200)
  //         );
  //       }
  //     )
  //   );
  //   renderWithProviders(<DisputeOrders />);

  //   await waitFor(() =>
  //     expect(screen.getByTestId("dispute-item-section")).toBeInTheDocument()
  //   );
  // });
});
