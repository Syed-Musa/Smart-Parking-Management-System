import { STORAGE_KEYS } from "@/utils/constants";
import { getJson, setJson } from "@/utils/storage";

function normalizeEmail(email) {
  return String(email ?? "").trim().toLowerCase();
}

export function getProfilesMap() {
  return getJson(STORAGE_KEYS.PROFILES) ?? {};
}

export function saveUserProfile(user) {
  if (!user?.email) return;

  const email = normalizeEmail(user.email);
  const profiles = getProfilesMap();

  profiles[email] = {
    id: user.id ?? profiles[email]?.id,
    name: user.name,
    email: user.email,
    phone: user.phone ?? profiles[email]?.phone,
    role: user.role,
  };

  setJson(STORAGE_KEYS.PROFILES, profiles);
}

export function getUserProfileByEmail(email) {
  const profiles = getProfilesMap();
  return profiles[normalizeEmail(email)] ?? null;
}
