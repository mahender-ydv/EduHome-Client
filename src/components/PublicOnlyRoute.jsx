import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getDashboardPath } from "../utils/roleRouting";
import Loader from "./Loader";

// Wraps pages that should never be visible to an already-logged-in user:
// login, register, forgot/reset password. This is what actually prevents the
// "hit back and land on the login form" problem - even if /login is still in
// browser history, rendering it while authenticated immediately redirects away
// instead of showing the form again.
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loader label="Checking your session..." />;
  if (user) return <Navigate to={getDashboardPath(user)} replace />;

  return children;
};

export default PublicOnlyRoute;
