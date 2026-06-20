import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setAuth, setAxiosToken, handleLogout } from "../store/auth/authSlice";
import { setAuthToken } from "../config/api";
import { Backdrop, CircularProgress } from "@mui/material";

function AuthRoute() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector((store) => store.auth);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const localStorageToken =
      localStorage.token && JSON.parse(localStorage.token);
    const userData =
      localStorage.userData === "undefined" ? false : localStorage.userData;
    const shopData =
      localStorage.shopData === "undefined" ? false : localStorage.shopData;

    if (!localStorageToken || !userData || !shopData) {
      navigate("/login");
      dispatch(handleLogout());
      setAuthToken();
    }

    if (!token && localStorageToken) {
      dispatch(setAuth());
      dispatch(setAxiosToken(localStorageToken.token));
    }

    if (localStorageToken) {
      dispatch(setAxiosToken(localStorageToken.token));
    }

    setIsLoading(false);
  }, [token, navigate, dispatch]);

  return isLoading ? (
    <div>
      <Backdrop
        sx={{ color: "#fff", zIndex: (theme) => theme.zIndex.drawer + 1 }}
        open={isLoading}
      >
        <CircularProgress color="inherit" />
      </Backdrop>
    </div>
  ) : (
    <Outlet />
  );
}

export default AuthRoute;
