//React
import { Fragment, useState, useEffect } from "react";

// MUI
import { IconButton, Divider } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
// Styles
import classes from "./CategoriesCascade.module.scss";

// Components
import BlueCheckBox from "../../../../components/checkbox/BlueCheckBox/BlueCheckBox";

const CascadeItem = ({
  showCheckbox = true,
  showArrow = true,
  categoryItem,
  category,
  level,
  handleChooseCategory,
  handleShowSubCategory,
}) => {
  const isSelectedCategory = categoryItem?.id === category[level];
  return (
    <div
      className={
        !isSelectedCategory && category[level] && level !== "thirdCat"
          ? classes.cascadeItem_disabled
          : classes.cascadeItem
      }
    >
      <div>
        {showCheckbox && (
          <BlueCheckBox
            checked={isSelectedCategory}
            disabled={!isSelectedCategory && category[level]}
            onChange={(e) =>
              handleChooseCategory(e.target.checked, level, categoryItem?.id)
            }
          />
        )}
        <p>{categoryItem?.name}</p>
      </div>
      {showArrow && (
        <IconButton onClick={handleShowSubCategory}>
          <ChevronRightIcon />
        </IconButton>
      )}
    </div>
  );
};

const CategoriesCascade = ({
  categoryOptions,
  category,
  handleSelectCategory,
  setSelectedCategory,
  handleCloseCategory,
  setCategoryString,
}) => {
  const [secondCatOptions, setSecondCatOptions] = useState([]);
  const [thirdCatOptions, setThirdCatOptions] = useState([]);

  const getSecondCatOptions = (firstCatId) => {
    handleSelectCategory(true, "firstCat", firstCatId);
    const secondCat = categoryOptions.find(
      (option) => option.id === firstCatId
    );

    if (secondCat) {
      setSecondCatOptions(secondCat?.children);
    } else {
      setSecondCatOptions([]);
    }
  };

  const getThirdCatOptions = (secondCatId) => {
    handleSelectCategory(true, "secondCat", secondCatId);
    const thirdCat = secondCatOptions?.find(
      (option) => option.id === secondCatId
    );

    if (thirdCat) {
      setThirdCatOptions(thirdCat?.children);
    } else {
      setThirdCatOptions([]);
    }
  };

  const handleChooseCategory = (checked, level, categoryId) => {
    if (checked) {
      handleSelectCategory(checked, level, categoryId);
      handleCloseCategory();
    } else {
      handleSelectCategory(checked, level, categoryId);
      switch (level) {
        case "firstCat":
          setSecondCatOptions([]);
          setThirdCatOptions([]);
          break;
        case "secondCat":
          setThirdCatOptions([]);
          break;
        default:
          break;
      }
    }
  };

  const getCategoriesString = () => {
    let categoriesString = [];

    if (category.firstCat) {
      const categoryOne = getCategoryData(categoryOptions, category.firstCat);
      categoriesString[0] = categoryOne?.name;

      if (category.secondCat) {
        const categoryTwo = getCategoryData(
          categoryOne?.children,
          category.secondCat
        );
        categoriesString[1] = categoryTwo?.name;

        if (category.thirdCat) {
          const categoryThree = getCategoryData(
            categoryTwo?.children,
            category.thirdCat
          );
          categoriesString[2] = categoryThree?.name;
        }
      }
    }

    const filteredCategories = categoriesString.filter((item) => item);
    setCategoryString(filteredCategories);
  };

  const getLastCategory = () => {
    const lastCategory =
      category.thirdCat || category.secondCat || category.firstCat;
    setSelectedCategory(lastCategory);
  };

  const getCategoryData = (parentCategoryOptions, categoryId) => {
    return parentCategoryOptions?.find((option) => option.id === categoryId);
  };

  useEffect(() => {
    getCategoriesString();
    getLastCategory();
  }, [category.firstCat, category.secondCat, category.thirdCat]);

  return (
    <section className={classes.cascadeContainer}>
      <div className={classes.categoryLevelContainer}>
        {categoryOptions?.map((firstCategory, firstCatIndex) => (
          <Fragment key={firstCatIndex}>
            <CascadeItem
              categoryItem={firstCategory}
              category={category}
              handleChooseCategory={handleChooseCategory}
              handleCloseCategory={handleCloseCategory}
              handleShowSubCategory={() =>
                getSecondCatOptions(firstCategory?.id)
              }
              level="firstCat"
            />
            <Divider />
          </Fragment>
        ))}
      </div>
      {secondCatOptions.length > 0 && (
        <div className={classes.categoryLevelContainer}>
          {secondCatOptions?.map((secondCategory, secondCatIndex) => (
            <Fragment key={secondCatIndex}>
              <CascadeItem
                categoryItem={secondCategory}
                category={category}
                handleChooseCategory={handleChooseCategory}
                handleCloseCategory={handleCloseCategory}
                handleShowSubCategory={() =>
                  getThirdCatOptions(secondCategory?.id)
                }
                level="secondCat"
              />
              <Divider />
            </Fragment>
          ))}
        </div>
      )}
      {thirdCatOptions.length > 0 && (
        <div className={classes.categoryLevelContainer}>
          {thirdCatOptions?.map((thirdCategory, thirdCatIndex) => (
            <Fragment key={thirdCatIndex}>
              <div
                className={classes.thirdCat}
                onClick={() =>
                  handleChooseCategory(true, "thirdCat", thirdCategory?.id)
                }
              >
                <CascadeItem
                  categoryItem={thirdCategory}
                  category={category}
                  level="thirdCat"
                  showArrow={false}
                  showCheckbox={false}
                />
              </div>
              <Divider />
            </Fragment>
          ))}
        </div>
      )}
    </section>
  );
};

export default CategoriesCascade;
