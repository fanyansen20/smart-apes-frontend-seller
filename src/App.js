//React
import React, { Suspense } from "react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";

//CSS
import "@fontsource/mulish";
import "@fontsource/poppins";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "./styles/app.global.scss";

//Helper
import AuthRoute from "./helper/AuthRoute";

//Layout
import GeneralLayout from "./layout/General/GeneralLayout";

//404 Page
import NotFound from "./pages/NotFound/NotFound";

//Products
import AddProducts from "./pages/AddProducts";
import MassUpload from "./pages/Auth/Products/MassUpload/MassUpload";
import ProductPreview from "./pages/Auth/Products/ProductPreview/ProductPreview";
import Products from "./pages/Auth/Products/Products";

//Orders
import DisputeOrders from "./pages/Auth/Orders/DisputeOrders";
import Orders from "./pages/Auth/Orders/Orders";
import PrintInvoice from "./pages/Auth/Orders/PrintInvoice/PrintInvoice";
import PrintMassInvoice from "./pages/Auth/Orders/PrintInvoice/PrintMassInvoice";
import LoadingPage from "./pages/LoadingPage";

//Promotion
import Promotion from "./pages/Auth/Promotion/Promotion";
const BundleDetails = React.lazy(() =>
  import("./pages/Auth/Promotion/Bundle/BundleDetails/BundleDetails")
);
const AddBundle = React.lazy(() =>
  import("./pages/Auth/Promotion/Bundle/AddBundle/AddBundle")
);

//Balance
const Balance = React.lazy(() => import("./pages/Auth/Balance/Balance"));

//Settings
const Settings = React.lazy(() => import("./pages/Auth/Settings/Settings"));

//Statistics
// const Statistics = React.lazy(() =>
//   import("./pages/Auth/Statistics/Statistics")
// );

//Auth
const Login = React.lazy(() => import("./pages/Auth/Login/Login"));
const Register = React.lazy(() => import("./pages/Auth/Register/Register"));
const SendEmailForgotPassword = React.lazy(() =>
  import("./pages/Auth/ForgotPassword/SendEmailForgotPassword")
);
const ResetPassword = React.lazy(() =>
  import("./pages/Auth/ForgotPassword/ResetPassword")
);
const Dashboard = React.lazy(() => import("./pages/Auth/Dashboard/Dashboard"));
const LoaderVerifyEmail = React.lazy(() => import("./pages/LoaderVerifyEmail"));
const StoreDecoration = React.lazy(() => import("./pages/StoreDecoration"));

function App() {
  return (
    <div className="App">
      <Router>
        <Suspense fallback={<LoadingPage />}>
          <Routes>
            <Route element={<GeneralLayout />}>
              <Route path="" element={<Navigate to="/dashboard" />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products">
                <Route index element={<Products />} />
                <Route path="mass-upload" element={<MassUpload />} />
                <Route path=":productAction" element={<AddProducts />}>
                  <Route path=":productType">
                    <Route path=":productId" />
                  </Route>
                </Route>
              </Route>
              <Route path="orders" element={<Orders />} />
              <Route path="dispute-orders" element={<DisputeOrders />} />
              <Route path="promotion">
                <Route index element={<Promotion />} />
                <Route path="bundle/add" element={<AddBundle />} />
                <Route
                  path="bundle/:bundleId/details"
                  element={<BundleDetails />}
                />
              </Route>
              <Route path="balance" element={<Balance />} />
              <Route path="settings" element={<Settings />} />
              {/* <Route path="statistics" element={<Statistics />} /> */}
              <Route path="/decoration" element={<StoreDecoration />} />
            </Route>
            <Route path="product/:productId" element={<ProductPreview />} />
            <Route path="invoice/:orderId" element={<PrintInvoice />} />
            <Route path="invoices/:orderIds" element={<PrintMassInvoice />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/forgot-password"
              element={<SendEmailForgotPassword />}
            />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/loader" element={<LoaderVerifyEmail />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Router>
    </div>
  );
}

export default App;
