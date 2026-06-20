// Test lib
import { render } from "@testing-library/react";

// Misc
import axios from "axios";

// Components
import OrderItem from "./OrderItem";

// Mock Data
const orderData = {
  buyer: {
    id: "ae1c995e-7a20-4cff-866a-3d346a836a5d",
    name: "Fajar Grip",
    profile_pic:
      "https://cloudflare-ipfs.com/ipfs/Qmd3W5DuhgHirLHGVixi6V76LhCkZUz6pnFt5AJBiyvHye/avatar/181.jpg",
    email: "fajar@grip.com",
    phone_number: "604.312.3028 x48148",
  },
  shop: {
    shop_id: "1d7574e7-5e52-4c1f-bd4c-c56a7f96519e",
    name: "Gislason - Lehner",
    checkout_shop_id: "64ae65e562e5140721b91ee4",
  },
  preorder: {
    is_active: false,
  },
  ref_code: "ORD-SG-20230712-0004",
  order_date: "2023-07-12T08:36:34.887Z",
  items: [
    {
      total_weight: {
        value: 500,
        unit: "GR",
      },
      dimension: {
        height: 20,
        width: 20,
        length: 20,
        unit: "CM",
      },
      preorder: {
        is_active: false,
      },
      shop_id: "1d7574e7-5e52-4c1f-bd4c-c56a7f96519e",
      item_id: "64a4d9e0c603bea84f97bb58",
      variant_id: "64a4d9e0c603bea84f97bb5b",
      type: "physical",
      title: "Rubik's Cube - 3 × 3, Red, Green, Blue",
      need_delivery: true,
      assigned_to_children: [],
      total_price: 15,
      qty: 1,
      active_discount: {
        _id: "64ae65e562e5140721b91ede",
        id: "64ae65e562e5140721b91ede",
      },
      product: {
        preorder: {
          is_active: false,
        },
        stats: {
          total_sales: 0,
          total_views: 0,
          last_updated: "2023-07-12T08:35:49.421Z",
        },
        rating: {
          count: 0,
          sum: 0,
          value: 0,
        },
        active_variant_detail: {
          variant_combo: [
            {
              name: "Size",
              value: "3 × 3",
              _id: "64a4d9e0c603bea84f97bb5c",
            },
            {
              name: "Color",
              value: "Red, Green, Blue",
              _id: "64a4d9e0c603bea84f97bb5d",
            },
          ],
          sku: "RGB33",
          _id: "64a4d9e0c603bea84f97bb5b",
          price: 15,
        },
        weight: {
          value: 500,
          unit: "GR",
        },
        id: "64a4d9e0c603bea84f97bb58",
        shop_id: "1d7574e7-5e52-4c1f-bd4c-c56a7f96519e",
        type: "physical",
        title: "Rubik's Cube",
        slug: "rubik's-cube",
        desc: "Original Rubik's Cube with durable axis and high quality color stickers",
        pictures: [],
        videos: [],
        delivery_company_ids: [],
        delivery_service_ids: [],
        country_ids: [],
        cover_image_url:
          "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/200/30125fac-c4ba-4e3c-a541-0d5897d13f31-1688525280310.webp",
        cover_image_url_500:
          "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/500/edeacb28-b605-44e1-ba59-eed3bdcac77a-1688525280436.webp",
        cover_image_url_700:
          "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/700/d0e156ec-7563-4f94-963d-44de92788ccd-1688525280520.webp",
        category_tree: [
          "64a3c8a26378cb838c2b5ec8",
          "64a3c8a26378cb838c2b5ec4",
          "64a3c8a26378cb838c2b5ec3",
        ],
        specifications: ["64a3c88e6378cb838c2b5e6f"],
        specification_values: ["64a3c88e6378cb838c2b5e8c"],
        price: 15,
        min_order: 1,
        wholesale_price: [],
        active_discount: {
          _id: "64ae65e562e5140721b91ee2",
          id: "64ae65e562e5140721b91ee2",
        },
        final_price: 15,
        _id: "64ae65e562e5140721b91edf",
        details: [],
        price_string: "S$15.00",
        final_price_string: "S$15.00",
      },
      notes: "",
      deleted: false,
      created_at: "2023-07-12T08:35:49.421Z",
      total_price_string: "S$15.00",
      id: "64ae65e562e5140721b91edd",
      price: 15,
      image_url:
        "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/200/30125fac-c4ba-4e3c-a541-0d5897d13f31-1688525280310.webp",
      image_url_500:
        "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/500/edeacb28-b605-44e1-ba59-eed3bdcac77a-1688525280436.webp",
      image_url_700:
        "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/700/d0e156ec-7563-4f94-963d-44de92788ccd-1688525280520.webp",
    },
  ],
  status: "",
  status_history: [
    {
      status: "PENDING",
      action_by: "SYSTEM",
      created_at: "2023-07-12T08:36:34.899Z",
      message: "Order is created",
      _id: "64ae661262e5140721b91ff6",
    },
  ],
  verification: {
    status: "PENDING",
    deadline_date: "2023-07-15T08:36:34.887Z",
    status_history: [
      {
        status: "PENDING",
        action_by: "SYSTEM",
        created_at: "2023-07-12T08:36:34.887Z",
        message: "Order verification is created",
        _id: "64ae661262e5140721b91ff8",
      },
    ],
    _id: "64ae661262e5140721b91ff7",
  },
  delivery_info: {
    sender: {
      checkout_item_ids: [],
      name: "Dr. Monica Labadie Sr.",
      phone_number: "940.894.8389 x328",
    },
    receiver: {
      name: "Myself",
      phone_number: "6512345678",
    },
    origin: {
      country_name: "Singapore",
      state_name: "Singapore",
      address_detail: "560 Rippin Mills",
      postal_code: "67843",
      address: "560 Rippin Mills, Singapore,  Singapore, 67843",
      longitude: 161.5283,
      latitude: -58.1524,
    },
    destination: {
      country_name: "Singapore",
      address_detail: "Orchard park",
      address: "Orchard park, undefined,  Singapore, 245674",
      postal_code: "245674",
    },
    total_weight: {
      value: 500,
      unit: "GR",
    },
    need_delivery: true,
    is_package_pickup: false,
    is_using_shop_fleet: true,
    shop_fleet: {
      shop_fleet_id: "9e5941c4-5467-4851-8e50-f9a40f8adcb6",
      name: "Gislason - Lehner's Fleet",
      mode: "custom",
      _id: "64ae661262e5140721b91ffa",
      id: "64ae661262e5140721b91ffa",
    },
    total_delivery_fee: 66,
    _id: "64ae661262e5140721b91ff9",
    total_delivery_fee_string: "S$66.00",
    id: "64ae661262e5140721b91ff9",
  },
  shipment: {
    tracking_number: "SFT-202307120004",
    need_delivery: true,
    _id: "64ae661262e5140721b91ffb",
    tracking: [],
  },
  payment_method: "Hitpay",
  price_summary: {
    item_prices: [15],
    total_item_price: 15,
    delivery_fee: 66,
    coupon_item_price: 0,
    tax_fee: 0,
    admin_fee: 0,
    payment_fee: 0,
    total_amount: 81,
    _id: "64ae661262e5140721b91ffc",
    total_item_price_string: "S$15.00",
    coupon_item_price_string: "",
    tax_fee_string: "",
    admin_fee_string: "",
    payment_fee_string: "",
    total_amount_string: "S$81.00",
    id: "64ae661262e5140721b91ffc",
  },
  type: "physical",
  deleted: false,
  created_at: "2023-07-12T08:36:34.913Z",
  detail: {
    auto_cancel_deadline: "2023-07-15T08:36:34.887Z",
    status_history: [],
  },
  id: "64ae661262e5140721b91ff5",
};

jest.mock(axios);

// Test
it("1. Render item for PENDING status", () => {
  render(<OrderItem orderData={orderData} />);
});

// TO be continued...
