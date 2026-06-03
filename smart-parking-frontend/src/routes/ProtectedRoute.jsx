import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { normalizeRole } from "@/utils/roleUtils";

function roleMismatchRedirect(role) {
  return role === "ADMIN" ? "/admin/dashboard" : "/user/tickets";
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const location = useLocation();
  const role = normalizeRole(user?.role);

  if (isLoading) {
    return <LoadingSpinner label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles?.length) {
    const allowed = allowedRoles.map(normalizeRole);
    if (!allowed.includes(role)) {
      return <Navigate to={roleMismatchRedirect(role)} replace />;
    }
  }

  const path = location.pathname;

  if (path.startsWith("/admin") && role !== "ADMIN") {
    return <Navigate to="/user/tickets" replace />;
  }

  if (path === "/user/book" && role !== "USER") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}
