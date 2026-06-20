// React Testing Library Test Utils
import { render } from "@testing-library/react";
import { SnackbarProvider } from "notistack";
import React from "react";
import { Provider } from "react-redux";
import { BrowserRouter as Router } from "react-router-dom";
import SnackbarClose from "../components/SnackbarClose";
import { setupStore } from "../config/store_test";

export function renderWithProviders(
  ui,
  {
    preloadedState = {},
    store = setupStore(preloadedState),
    ...renderOptions
  } = {}
) {
  function Wrapper({ children }) {
    return (
      <Provider store={store}>
        <SnackbarProvider
          action={(snackbarKey) => <SnackbarClose snackbarKey={snackbarKey} />}
        >
          <Router>{children}</Router>
        </SnackbarProvider>
      </Provider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) };
}
