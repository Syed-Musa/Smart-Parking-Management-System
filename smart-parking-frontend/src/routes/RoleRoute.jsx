import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { normalizeRole } from "@/utils/roleUtils";

export function RoleRoute({ children, allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const role = normalizeRole(user?.role);
  const allowed = allowedRoles.map(normalizeRole);

  if (!allowed.includes(role)) {
    const fallback = role === "ADMIN" ? "/admin/dashboard" : "/user/tickets";
    return <Navigate to={fallback} replace />;
  }

  return children;
}
