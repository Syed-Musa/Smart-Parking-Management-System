/**
 * Normalizes role strings from JWT, API, or storage to ADMIN | USER.
 */
export function normalizeRole(role) {
  if (!role) return "USER";

  const value = String(role).trim().toUpperCase();

  if (value === "ROLE_ADMIN" || value === "ADMIN") {
    return "ADMIN";
  }

  if (value === "ROLE_USER" || value === "USER") {
    return "USER";
  }

  return "USER";
}
