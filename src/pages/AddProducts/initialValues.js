export const initProductInformation = ({ productType }) => ({
  title: "",
  type: productType,
  desc: "",
  child_category_id: "",
});

export const initVariantList = [
  {
    firstVariant: "",
    productVariantImg: null,
    details: [
      {
        secondVariant: "",
        base_price: "",
        stock: "",
        product_availability: "LIMITED",
        discount: {
          status: "INACTIVE",
          final_price: 0.01,
        },
        sku: null,
        is_main: true,
        is_enabled: true,
        min_order: null,
      },
    ],
  },
];

export const initVariantDetails = [
  {
    min_order: null,
    base_price: null,
    stock: null,
    discount: {
      status: "INACTIVE",
      final_price: 0.01,
    },
    sku: null,
    product_availability: "LIMITED",
    is_main: true,
    is_enabled: true,
    weight: {
      value: null,
      unit: "GR",
    },
    dimension: {
      width: null,
      height: null,
      length: null,
      unit: "MM",
    },
  },
];
