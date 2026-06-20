import { configureStore } from "@reduxjs/toolkit";

import { rootReducer } from "./store";

export function setupStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
  });
}
