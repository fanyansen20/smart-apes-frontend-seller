import { combineReducers, configureStore } from "@reduxjs/toolkit";
import authReducer from "../store/auth/authSlice";
import productCategoryReducer from "../store/productCategory/productCategorySlice";
import registerReducer from "../store/register/registerSlice";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";
import thunk from "redux-thunk";
import addProductsReducer from "../store/addProducts/addProductsSlice";
import specificationValuesSlice from "../store/specificationValuesSlice/specificationValuesSlice";
import productByNameSlice from "../store/checkProductName/checkProductNameSlice";
import emailCheckSlice from "../store/checkEmail/checkEmailSlice";
import getCountriesSlice from "../store/getCountries/getCountriesSlice";
import getStatesSlice from "../store/getStates/getStatesSlice";
import getCitiesSlice from "../store/getCities/getCitiesSlice";
import shopNameCheckSlice from "../store/checkShopName/checkShopNameSlice";
import phoneNumberCheckSlice from "../store/checkPhoneNumber/checkPhoneNumberSlice";
import postalCodeCheckSlice from "../store/checkPostalCode/checkPostalCodeSlice";
import verifyEmailSlice from "../store/verifyEmail/verifyEmailSlice";
import patchStoreDecorationSlice from "../store/patchStoreDecoration/patchStoreDecorationSlice";
import getIncomeAnalyticsSlice from "../store/getIncomeAnalytics/getIncomeAnalyticsSlice";
import getProductsByShopIdSlice from "../store/getProductsByShopId/getProductsByShopIdSlice";
import getMassUploadHistorySlice from "../store/getMassUploadHistory/getMassUploadHistorySlice";
import getMassUploadHistoryErrorFileSlice from "../store/getMassUploadHistoryErrorFile/getMassUploadHistoryErrorFileSlice";
import getProductByIdSlice from "../store/getProductById/getProductByIdSlice";
import getGeneralTemplateProductsSlice from "../store/getGeneralTemplateProducts/getGeneralTemplateProductsSlice";
import getSpecificTemplateProductsSlice from "../store/getSpecificTemplateProducts/getSpecificTemplateProductsSlice";
import getSpecificationsByCategoryIdSlice from "../store/getSpecificationsByCategoryId/getSpecificationsByCategoryIdSlice";
import patchProductByIdSlice from "../store/patchProductById/patchProductByIdSlice";
import getStoreDecorationSlice from "../store/getStoreDecoration/getStoreDecoration";
import newOrderSlice from "../store/notifications/newOrderSlice";
import newCancelOrderSlice from "../store/notifications/newCancelOrderSlice";
import getProductsTemplateByCategoryIdsSlice from "../store/getProductsTemplateByCategoryIds/getProductsTemplateByCategoryIdsSlice";
import getBankListSlice from "../store/getBankList/getBankListSlice";
import getBankAccountListSlice from "../store/getBankAccountList/getBankAccountListSlice";
import addBankAccountSlice from "../store/addBankAccount/addBankAccountSlice";
import editBankAccountSlice from "../store/editBankAccount/editBankAccountSlice";
import deleteBankAccountSlice from "../store/deleteBankAccount/deleteBankAccountSlice";
import requestWithdrawSlice from "../store/withdraw/requestWithdrawSlice";
import balanceTransactionsSlice from "../store/balance/balanceTransactionsSlice";
import disputeOrderSlice from "../store/disputeOrders/disputeOrderSlice";

export const rootReducer = combineReducers({
  auth: authReducer,
  register: registerReducer,
  productCategory: productCategoryReducer,
  addProducts: addProductsReducer,
  patchProductById: patchProductByIdSlice,
  specificationValues: specificationValuesSlice,
  productByName: productByNameSlice,
  emailCheck: emailCheckSlice,
  getCountries: getCountriesSlice,
  getStates: getStatesSlice,
  getCities: getCitiesSlice,
  shopNameCheck: shopNameCheckSlice,
  phoneNumberCheck: phoneNumberCheckSlice,
  postalCodeCheck: postalCodeCheckSlice,
  verifyEmail: verifyEmailSlice,
  newOrder: newOrderSlice,
  newCancelOrder: newCancelOrderSlice,
  patchStoreDecoration: patchStoreDecorationSlice,
  getIncomeAnalytics: getIncomeAnalyticsSlice,
  getProductsByShopId: getProductsByShopIdSlice,
  getMassUploadHistory: getMassUploadHistorySlice,
  getMassUploadHistoryErrorFile: getMassUploadHistoryErrorFileSlice,
  getProductById: getProductByIdSlice,
  getGeneralTemplateProducts: getGeneralTemplateProductsSlice,
  getSpecificTemplateProducts: getSpecificTemplateProductsSlice,
  getSpecificationsByCategoryId: getSpecificationsByCategoryIdSlice,
  getStoreDecoration: getStoreDecorationSlice,
  getProductsTemplateByCategoryIds: getProductsTemplateByCategoryIdsSlice,
  getBankList: getBankListSlice,
  getBankAccountList: getBankAccountListSlice,
  addBankAccount: addBankAccountSlice,
  editBankAccount: editBankAccountSlice,
  deleteBankAccount: deleteBankAccountSlice,
  requestWithdraw: requestWithdrawSlice,
  balanceTransactions: balanceTransactionsSlice,
  disputeOrders: disputeOrderSlice,
});

const persistConfig = {
  key: "root",
  storage,
  whitelist: [
    "productCategory",
    "auth",
    "specificationValues",
    "getProductById",
  ],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  devTools: process.env.NODE_ENV !== "production",
  middleware: [thunk],
});

export const persistor = persistStore(store);
