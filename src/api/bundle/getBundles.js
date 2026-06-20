import { axiosInstance } from "../../config/api";

// Constant
export const BUNDLE_CATEGORIES = [
  { label: "All Bundle", param: "ALL_BUNDLE" },
  { label: "Coming Soon", param: "COMING_SOON" },
  { label: "Ongoing", param: "ONGOING" },
  { label: "Ended", param: "ENDED" },
];

const getCategoryParam = (activeCategory) => {
  const categoryParam = new URLSearchParams();
  switch (activeCategory) {
    case BUNDLE_CATEGORIES[0].param:
      break;
    case BUNDLE_CATEGORIES[1].param:
      categoryParam.append("is_start", false);
      categoryParam.append("is_stop", false);
      break;
    case BUNDLE_CATEGORIES[2].param:
      categoryParam.append("is_start", true);
      categoryParam.append("is_stop", false);
      break;
    case BUNDLE_CATEGORIES[3].param:
      categoryParam.append("is_stop", true);
      break;
    default:
      break;
  }

  return categoryParam;
};

export const getBundles = async (activeCategory) => {
  try {
    const allBundle = await axiosInstance.get(
      `/bundles?limit=100&sort_by=created_at:desc`
    );

    const allParams = getCategoryParam(activeCategory);
    allParams.append("limit", 100);
    allParams.append("sort_by", "created_at:desc");

    const bundles = await axiosInstance.get(`/bundles?${allParams.toString()}`);

    return [allBundle, bundles];
  } catch (error) {
    return error.response;
  }
};
