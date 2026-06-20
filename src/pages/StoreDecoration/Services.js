export const parseStoreDecorationObjectIntoFormData = (
  storeDecorationObject
) => {
  const formData = new FormData();

  for (const [key, value] of Object.entries(storeDecorationObject)) {
    formData.set(key, value);
  }

  return formData;
};
