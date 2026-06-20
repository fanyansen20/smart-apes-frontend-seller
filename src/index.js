import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { StyledEngineProvider } from "@mui/material";
import { SnackbarProvider } from "notistack";
import LoadingPage from "./pages/LoadingPage";

// Redux
import { Provider } from "react-redux";
import { persistor, store } from "./config/store";
import { PersistGate } from "redux-persist/integration/react";
import SnackbarClose from "./components/SnackbarClose";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <Provider store={store}>
    <PersistGate loading={<LoadingPage />} persistor={persistor}>
      <StyledEngineProvider injectFirst>
        <SnackbarProvider
          action={(snackbarKey) => <SnackbarClose snackbarKey={snackbarKey} />}
        >
          <App />
        </SnackbarProvider>
      </StyledEngineProvider>
    </PersistGate>
  </Provider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
