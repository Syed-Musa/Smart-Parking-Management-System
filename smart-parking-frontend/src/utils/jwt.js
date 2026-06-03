import { jwtDecode } from "jwt-decode";

export function decodeToken(token) {
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch {
    return null;
  }
}

export function getEmailFromToken(token) {
  const payload = decodeToken(token);
  return payload?.sub ?? payload?.email ?? null;
}

export function isTokenExpired(token) {
  const payload = decodeToken(token);
  if (!payload?.exp) return true;
  return Date.now() >= payload.exp * 1000;
}
