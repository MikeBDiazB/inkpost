import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../context/userContext";

const RequireAuth = () => {
  const { user } = useUser();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ from: location.pathname }} />;
};

export default RequireAuth;
