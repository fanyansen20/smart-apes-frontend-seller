export const delay = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};
export const downloadFileFromUrl = (blob, fileName) => {
  const a = document.createElement("a");

  a.href = window.URL.createObjectURL(blob);
  a.download = fileName || "";
  a.click();
};

export const filterObject = (object, arrayKeys) => {
  const filteredObjects = {};

  for (const key of arrayKeys) {
    filteredObjects[key] = object[key];
  }

  return filteredObjects;
};

export const initNumber = (value) => value || 0;
