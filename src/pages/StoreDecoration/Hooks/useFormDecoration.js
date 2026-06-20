import React, { useMemo, useCallback } from "react";
import FeaturedProducts from "../Form/FeaturedProducts";
import StoreBanner from "../Form/StoreBanner";
import StoreDescription from "../Form/StoreDescription";
import StoreLogo from "../Form/StoreLogo";

function useFormDecoration() {
  const formDecorationContent = [
    {
      label: useMemo(
        () => [
          {
            title: "Featured Products",
            description:
              "This feature is to show all of your Featured Products to your Store Homepage",
          },
        ],
        []
      ),
      Content: useCallback(() => <FeaturedProducts />, []),
      borderless: true,
    },
    {
      label: useMemo(
        () => [
          {
            title: "Store Logo",
            description:
              "Make sure your store logo resolution is 300 x 300px. Pics extension is .jpg .jpeg and .png and maximum size is 2MB",
          },
        ],
        []
      ),
      Content: useCallback(() => <StoreLogo />, []),
      borderless: true,
    },
    {
      label: useMemo(
        () => [
          {
            title: "Store Banner",
            description:
              "Pics extension .jpg .jpeg .png and Maximum Picture size is 2 MB (for the optimal pictures use Picture with ratio 5.2:1, example: 1560 x 300px) ",
          },
        ],
        []
      ),
      Content: useCallback(() => <StoreBanner />, []),
      borderless: true,
    },
    {
      label: useMemo(
        () => [
          {
            title: "Store Description",
            description:
              "Describe your store description so you can attract your customer",
          },
        ],
        []
      ),
      Content: useCallback(() => <StoreDescription />, []),
      borderless: true,
    },
  ];

  return formDecorationContent;
}

export default useFormDecoration;
