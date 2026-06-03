import axiosInstance from "@/api/axiosInstance";
import { getEmailFromToken } from "@/utils/jwt";
import { ROLES, ROLE_IDS } from "@/utils/constants";
import { getUserProfileByEmail, saveUserProfile } from "@/utils/authProfiles";

function roleIdToRole(roleId) {
  return Number(roleId) === ROLE_IDS.ADMIN ? ROLES.ADMIN : ROLES.USER;
}

function buildUserFromProfile(profile, emailFallback) {
  if (profile) {
    return {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      role: profile.role,
    };
  }

  return {
    email: emailFallback,
    name: emailFallback?.split("@")[0] ?? "User",
    role: ROLES.USER,
  };
}

export async function login(credentials) {
  const { data } = await axiosInstance.post("/auth/login", {
    email: credentials.email.trim(),
    password: credentials.password,
  });

  const email = getEmailFromToken(data.token);
  const profile = getUserProfileByEmail(email);
  const user = buildUserFromProfile(profile, email);

  saveUserProfile(user);

  return {
    token: data.token,
    message: data.message ?? "Login successful",
    user,
  };
}

export async function register(payload) {
  const { data } = await axiosInstance.post("/auth/register", {
    name: payload.name.trim(),
    email: payload.email.trim(),
    password: payload.password,
    phone: payload.phone.trim(),
    roleId: Number(payload.roleId),
  });

  const user = {
    id: data.id,
    name: data.name,
    email: data.email,
    phone: data.phone,
    role: data.role ?? roleIdToRole(payload.roleId),
  };

  saveUserProfile(user);

  return { user };
}
