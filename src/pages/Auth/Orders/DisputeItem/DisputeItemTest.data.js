export const DUMMY_REFUND_INITIATED_ORDER = {
  id: "9df96bab-45f5-4b5c-9d49-67fff943dcb7",
  buyerName: "Redian Grip Principle",
  complaintReason: "Items damaged because of seller or courier",
  createdAt: "19 February 2024 08:42",
  histories: [
    {
      createdAt: "19 February 2024",
      name: "INITIATE_COMPLAIN",
      text: "Buyer start complain this order with Order No. ORD-SG-20240219-0002",
      attachments: [
        {
          type: "image",
          url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/ComplainOrderUseCase/image/ea25d9b8-0e9a-44a8-99c9-7dc7d8e65130.jpg",
        },
      ],
      orderReferenceCode: "ORD-SG-20240219-0002",
      reason: "Items damaged because of seller or courier",
    },
  ],
  items: [
    {
      imageUrl:
        "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/seed/products/500/ade7b41e-121c-4238-b050-08d1e28a58cb.webp",
      name: "Google Nest Mini",
      quantity: 1,
      unitPrice: "S$250.00",
    },
  ],
  orderReferenceCode: "ORD-SG-20240219-0002",
  refundAmount: {
    deliveryFee: "S$7.00",
    totalItemPrice: "S$250.00",
  },
  shopName: "Pacocha - Daugherty",
  status: "REFUND_INITIATED",
  refundDate: "19 February 2024",
};

export const DUMMY_REFUND_ISSUED_ORDER = {
  id: "ab2c6304-cfce-41f7-bd0a-21a03b97776e",
  buyerName: "Redian Grip Principle",
  complaintReason: "Items damaged because of seller or courier",
  createdAt: "1 February 2024 13:54",
  histories: [
    {
      createdAt: "1 February 2024",
      name: "INITIATE_COMPLAIN",
      text: "Buyer start complain this order with Order No. ORD-SG-20240201-0002",
      attachments: [
        {
          type: "image",
          url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/ComplainOrderUseCase/image/30d63b92-6a5f-4bed-9503-3cb5be3fd6f5.jpg",
        },
      ],
      orderReferenceCode: "ORD-SG-20240201-0002",
      reason: "Items damaged because of seller or courier",
    },
    {
      createdAt: "1 February 2024",
      name: "RESOLUTION_ACTION",
      text: "Agent has decided the Dispute. Resolution will be Refund. Click here to see the {Dispute Resolution}",
      attachments: [],
      disputeResolutionLink: "",
      resolution: "Refund",
    },
    {
      createdAt: "1 February 2024",
      name: "REFUNDED",
      text: "Buyer S$28.00 refund is transferred to Buyer wallet",
      attachments: [],
    },
  ],
  items: [
    {
      imageUrl:
        "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/seed/products/500/934632ad-8729-4ee2-ae6e-3dbc2c3a9b92.webp",
      name: "Lego Hogwarts Castle",
      quantity: 1,
      unitPrice: "S$20.00",
    },
  ],
  orderReferenceCode: "ORD-SG-20240201-0002",
  refundAmount: {
    deliveryFee: "S$8.00",
    totalItemPrice: "S$20.00",
  },
  shopName: "Pacocha - Daugherty",
  status: "REFUND_ISSUED",
  refundDate: "1 February 2024",
};

export const DUMMY_REFUND_REJECTED_ORDER = {
  id: "c0dec207-626a-432e-91c9-9663299b284e",
  buyerName: "Redian Grip Principle",
  complaintReason: "Items doesn't match description",
  createdAt: "12 February 2024 09:06",
  histories: [
    {
      createdAt: "12 February 2024",
      name: "INITIATE_COMPLAIN",
      text: "Buyer start complain this order with Order No. ORD-SG-20240205-0016",
      attachments: [
        {
          type: "video",
          url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/ComplainOrderUseCase/video/09c662fc-d40a-4616-ac78-026373a387fe.mp4",
        },
        {
          type: "image",
          url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/ComplainOrderUseCase/image/bf9757b4-6d90-47f6-9f27-024f6a439540.jpg",
        },
      ],
      orderReferenceCode: "ORD-SG-20240205-0016",
      reason: "Items doesn't match description",
    },
    {
      createdAt: "12 February 2024",
      name: "RESOLUTION_ACTION",
      text: "Agent has decided the Dispute. Resolution will be Refund. Click here to see the {Dispute Resolution}",
      attachments: [],
      disputeResolutionLink: "",
      resolution: "Reject",
    },
    {
      createdAt: "12 February 2024",
      name: "REFUND_REJECTED",
      text: "Seller rejects the refund request due to: ",
      attachments: [
        {
          type: "video",
          url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/RejectRefundRequestUseCase/video/4d50499e-dadb-43d0-a944-8e9b11b99b41.mp4",
        },
        {
          type: "image",
          url: "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/RejectRefundRequestUseCase/image/45afa613-0367-425e-99a1-cb3a45e4af13.jpg",
        },
      ],
      description: "lorem ipsum",
      reason: "Buyer didn't provide sufficient evidence",
    },
  ],
  items: [
    {
      imageUrl:
        "https://stage-smartapes-cdn.sgp1.digitaloceanspaces.com/images/500/deece49b-a775-4727-821f-f6f1761b70fc-1699322304673.webp",
      name: "Huawei E5576 Modem Mifi 4G LTE 3G (900/850/2100 MHz), LTE B1/B3/B5/B8/B26/B40 LTE CAT 4 DL : 150 Mbps | UL : 50 Mbps",
      quantity: 2,
      unitPrice: "S$95.00",
    },
  ],
  orderReferenceCode: "ORD-SG-20240205-0016",
  refundAmount: {
    deliveryFee: "S$12.85",
    totalItemPrice: "S$190.00",
  },
  shopName: "Pacocha - Daugherty",
  status: "REFUND_REJECTED",
  refundDate: "12 February 2024",
};
