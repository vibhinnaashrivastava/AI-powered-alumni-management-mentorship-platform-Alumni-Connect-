import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/auth";
import Loader from "./Loader";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    const home = `/${String(user?.role || "student").toLowerCase()}/dashboard`;
    return <Navigate to={home} replace />;
  }

  return children;
}
