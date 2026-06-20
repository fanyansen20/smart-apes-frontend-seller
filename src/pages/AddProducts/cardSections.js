import React, { useMemo, useCallback } from "react";
import ProductInformation from "./Forms/ProductInformation";
import ProductsPhotos from "./Forms/ProductPhotos";
import StockAndPrice from "./Forms/StockAndPrice";
import WeightAndDelivery from "./Forms/WeightAndDelivery";
import UploadProducts from "./Forms/UploadProducts";

export const useCardSections = (props) => {
  const {
    productsPhotos,
    setProductsPhotos,
    productInformation,
    selectedNestedCategory,
    specificationOptions,
    specificationsList,
    setSpecificationOptions,
    setSpecificationsList,
    setSelectedNestedCategory,
    setProductInformation,
    stockAndPrice,
    variantList,
    showAddVariant,
    showAddWholesale,
    rowsVariant,
    defaultMinOrder,
    defaultProductStatus,
    setVariantDetails,
    setRowsVariant,
    setVariantList,
    setShowAddVariant,
    setShowAddWholesale,
    setAllVariantData,
    setStockAndPrice,
    productType,
    weightAndDelivery,
    variant_details,
    deliveryType,
    setAllWeightData,
    setWeightAndDelivery,
    uploadProducts,
    setUploadProducts,
    createData,
    initVariantDetails,
    initVariantList,
    productForm,
  } = props;

  const { setValue } = productForm;

  const weightAndDeliverySection = {
    label: useMemo(
      () => [
        {
          title: "Weight and Delivery",
          description:
            "Weight of your product is really important to calculate the Delivery Cost to the customer address.",
        },
      ],
      []
    ),
    Content: useCallback(
      () => (
        <WeightAndDelivery
          data={{
            ...weightAndDelivery,
            productWeight: variant_details[0].weight.value,
            productVolume: {
              ...variant_details[0].dimension,
            },
            deliveryType,
            variant_details,
          }}
          setData={(name, value) => {
            if (name === "allWeightData") {
              setAllWeightData(value);
            } else {
              setWeightAndDelivery({
                ...weightAndDelivery,
                [name]: value,
              });
            }
          }}
        />
      ),
      [
        weightAndDelivery,
        variant_details,
        deliveryType,
        setAllWeightData,
        setWeightAndDelivery,
      ]
    ),
  };

  const uploadProductSection = {
    label: useMemo(
      () => [
        {
          title: "Upload Products",
          description:
            "Upload your Digital Products here. All your files is going to be stored in our virtual warehouse. Maximum size is 500MB",
        },
      ],
      []
    ),
    Content: useCallback(
      () => (
        <UploadProducts
          data={uploadProducts}
          setData={(name, value) => {
            setUploadProducts({
              ...uploadProducts,
              [name]: value,
            });
          }}
        />
      ),
      [uploadProducts, setUploadProducts]
    ),
  };

  const validateProductSection = () => {
    if (productType === "physical") {
      return { ...weightAndDeliverySection };
    }

    if (productType === "digital") {
      return { ...uploadProductSection };
    }

    return null;
  };

  const cardFormSections = [
    {
      label: useMemo(
        () => [
          {
            title: "Product Photos",
            description:
              "Pics extension .jpg .jpeg .png and minimum size is 300 x 300px (for the optimal pictures use minimum size 700 x 700px",
          },
          {
            description:
              "Select pictures of the product or drag it to the box and put it like 5 foto all in one. Put atleast 3 foto to give attraction to the customer",
          },
        ],
        []
      ),
      Content: useCallback(
        () => (
          <ProductsPhotos
            data={{
              ...productsPhotos,
              productAdditionalImages: productsPhotos.productImageCovers
                ? [
                    productsPhotos.productImageCovers,
                    ...productsPhotos.productAdditionalImages,
                  ]
                : [...productsPhotos.productAdditionalImages],
            }}
            setProductsPhotosData={setProductsPhotos}
          />
        ),
        [productsPhotos, setProductsPhotos]
      ),
    },
    {
      label: useMemo(
        () => [
          {
            title: "Product Information",
            description:
              "Product information details is very important for product itself. Make sure the product information is correct.",
          },
        ],
        []
      ),
      Content: useCallback(
        () => (
          <ProductInformation
            data={{
              ...productInformation,
              selectedNestedCategory,
              specificationOptions,
              specificationsList,
            }}
            setData={(data) => {
              const {
                selectedNestedCategory,
                child_category_id,
                specificationOptions: selectedSpecifications,
                specificationsList: changesSpecificationsList,
                ...otherData
              } = data;

              if (selectedSpecifications && selectedSpecifications.length > 0) {
                setSpecificationOptions(selectedSpecifications);
              }

              if (
                changesSpecificationsList &&
                changesSpecificationsList.length > 0
              ) {
                setSpecificationsList(changesSpecificationsList);
              }

              if (data?.selectedNestedCategory) {
                setSelectedNestedCategory(selectedNestedCategory);
                setProductInformation({
                  ...productInformation,
                  ...otherData,
                  child_category_id,
                });
              } else {
                setProductInformation({
                  ...productInformation,
                  ...otherData,
                });
              }
            }}
          />
        ),
        [
          productInformation,
          selectedNestedCategory,
          specificationOptions,
          specificationsList,
          setSpecificationOptions,
          setSelectedNestedCategory,
          setProductInformation,
          setSpecificationsList,
        ]
      ),
    },
    {
      label: useMemo(
        () => [
          {
            title: "Stock and Price",
            description:
              "Make sure your product stock is correct when you enter the quantity of the product. Don’t forget to insert the product price too.",
          },
        ],
        []
      ),
      Content: useCallback(
        () => (
          <StockAndPrice
            data={{
              ...stockAndPrice,
              variant_details,
              variantList,
              showAddVariant,
              showAddWholesale,
              rowsVariant,
              defaultMinOrder,
              defaultProductStatus,
            }}
            setData={(name, value) => {
              const initialRowsVariant = [createData("Variant 1", "", [])];

              if (name === "variant_details") {
                setVariantDetails(value);
              } else if (name === "showAddVariant") {
                if (!value) {
                  setRowsVariant([]);
                  setVariantList([]);
                  setValue("rowsVariant", []);
                  setValue("variantList", []);
                } else {
                  setRowsVariant(initialRowsVariant);
                  setVariantList(initVariantList);
                  setValue("rowsVariant", initialRowsVariant);
                  setValue("variantList", initVariantList);
                }
                setVariantDetails([
                  {
                    ...initVariantDetails[0],
                    weight: variant_details[0].weight,
                    dimension: variant_details[0].dimension,
                  },
                ]);
                setShowAddVariant(value);
              } else if (name === "showAddWholesale") {
                setShowAddWholesale(value);
              } else if (name === "allVariantData") {
                setAllVariantData(value);
              } else {
                setStockAndPrice({
                  ...stockAndPrice,
                  [name]: value,
                });
              }
            }}
          />
        ),
        [
          stockAndPrice,
          variant_details,
          variantList,
          showAddVariant,
          showAddWholesale,
          rowsVariant,
          setAllVariantData,
          defaultMinOrder,
          defaultProductStatus,
          setVariantDetails,
          setRowsVariant,
          setVariantList,
          setShowAddVariant,
          setShowAddWholesale,
          setStockAndPrice,
          createData,
          initVariantList,
          initVariantDetails,
          setValue,
        ]
      ),
    },
    validateProductSection(),
  ];

  return cardFormSections;
};
