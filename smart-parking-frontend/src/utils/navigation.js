import { normalizeRole } from "@/utils/roleUtils";

export function getRoleRedirectPath(role, fallback = "/user/vehicles") {
  const normalized = normalizeRole(role);
  if (normalized === "ADMIN") return "/admin/dashboard";
  if (normalized === "USER") return "/user/vehicles";
  return fallback;
}
