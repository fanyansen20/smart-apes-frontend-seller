import { initVariantList } from "./initialValues";

export const parseDataProductIntoFormData = ({
  action,
  productData,
  productFields,
}) => {
  const formData = new FormData();

  for (const field of productFields) {
    if (productData[field] || typeof productData[field] === "boolean") {
      if (Array.isArray(productData[field])) {
        if (productData[field].length > 0) {
          if (field === "productAdditionalImages") {
            for (const valueProduct of productData[field]) {
              formData.append(field, valueProduct);
            }
          } else if (field === "productVariantDetailImages") {
            for (const valueProduct of productData[field]) {
              formData.append(field, valueProduct);
            }
          } else {
            for (const valueProduct of productData[field]) {
              if (Array.isArray(valueProduct)) {
                for (const childArrayValue of valueProduct) {
                  formData.append(`${field}[][]`, childArrayValue);
                }
              } else if (typeof valueProduct === "object") {
                if (valueProduct) {
                  for (const objectKey in valueProduct) {
                    if (
                      valueProduct[objectKey] ||
                      valueProduct[objectKey] === "" ||
                      typeof valueProduct[objectKey] === "boolean"
                    ) {
                      if (Array.isArray(valueProduct[objectKey])) {
                        for (const value2d of valueProduct[objectKey]) {
                          if (Array.isArray(value2d)) {
                            for (const value3d of value2d) {
                              formData.append(
                                `${field}[${productData[field].indexOf(
                                  valueProduct
                                )}][${objectKey}][${valueProduct[
                                  objectKey
                                ].indexOf(value2d)}][${value2d.indexOf(
                                  value3d
                                )}]`,
                                value3d
                              );
                            }
                          } else if (typeof value2d === "object") {
                            for (const value2dKey in value2d) {
                              formData.append(
                                `${field}[${productData[field].indexOf(
                                  valueProduct
                                )}][${objectKey}][${valueProduct[
                                  objectKey
                                ].indexOf(value2d)}][${value2dKey}]`,
                                value2d[value2dKey]
                              );
                            }
                          } else {
                            formData.append(
                              `${field}[${productData[field].indexOf(
                                valueProduct
                              )}][${objectKey}][${valueProduct[
                                objectKey
                              ].indexOf(value2d)}]`,
                              value2d
                            );
                          }
                        }
                      } else if (typeof valueProduct[objectKey] === "object") {
                        for (const childKey in valueProduct[objectKey]) {
                          formData.append(
                            `${field}[${productData[field].indexOf(
                              valueProduct
                            )}][${objectKey}][${childKey}]`,
                            valueProduct[objectKey][childKey]
                          );
                        }
                      } else {
                        formData.append(
                          `${field}[${productData[field].indexOf(
                            valueProduct
                          )}][${objectKey}]`,
                          valueProduct[objectKey]
                        );
                      }
                    }
                  }
                } else {
                  formData.append(field + "[]", "");
                }
              } else {
                formData.append(field + "[]", valueProduct);
              }
            }
          }
        } else if (
          action === "edit" &&
          (field === "details" || field === "specifications")
        ) {
          formData.append(field, "");
        }
      } else if (typeof productData[field] === "object") {
        if (field !== "productImageCovers") {
          for (const key in productData[field]) {
            formData.set(`${field}.${key}`, productData[field][key]);
          }
        } else {
          formData.set(field, productData[field]);
        }
      } else {
        formData.set(field, productData[field]);
      }
    }
  }

  return formData;
};

export const generateVariantList = (currentRowVariant, currentVariantList) => {
  const initNewDetail = {
    secondVariant: "",
    base_price: "",
    stock: "",
    product_availability: "LIMITED",
    discount: {
      status: "INACTIVE",
      final_price: 0.01,
    },
    sku: null,
    is_main: false,
    is_enabled: true,
    min_order: currentVariantList[0]?.details[0]?.min_order || null,
    _id: null,
  };
  const isFirstVariantValueExist =
    currentRowVariant[0]?.variantValue?.length > 0;
  const getGeneratedVariantList = currentRowVariant[0]?.variantValue.map(
    (v, id) => {
      const newVariantList = currentVariantList?.find(
        (item) =>
          item.firstVariant === v ||
          item.details.find((detail) => detail.secondVariant === v)
      ) || { ...initVariantList[0], firstVariant: v };

      const generateDetails = () => {
        if (currentRowVariant[1]?.variantValue?.length > 0) {
          return currentRowVariant[1]?.variantValue.map((value, idx) => ({
            ...(currentVariantList[id]?.details[idx]
              ? currentVariantList[id]?.details[idx]
              : initNewDetail),
            secondVariant: value,
            _id: null,
          }));
        }

        if (currentRowVariant.length === 1) {
          const previousVariantList = {
            ...newVariantList?.details[0],
            is_main: id === 0,
            min_order: currentVariantList[0]?.details[0]?.min_order || null,
          };
          if (previousVariantList.secondVariant) {
            delete previousVariantList.secondVariant;
          }
          return [previousVariantList];
        }

        return newVariantList?.details?.map((detail) => ({
          ...(currentRowVariant[1]?.label ? { secondVariant: "" } : {}),
          ...detail,
          is_main: id === 0,
        }));
      };

      return {
        ...newVariantList,
        details: generateDetails(),
      };
    }
  );
  const defaultVariantList = [
    {
      ...currentVariantList[0],
      details: [
        {
          ...initNewDetail,
          secondVariant: "",
          _id: null,
        },
      ],
    },
  ];
  const listOfFirstVariant = isFirstVariantValueExist
    ? getGeneratedVariantList
    : defaultVariantList;

  return listOfFirstVariant;
};

export const createData = (label, variantType, variantValue) => ({
  label,
  variantType,
  variantValue,
});
