import { apiRequest } from "./api";
import type {
  AuthData,
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
} from "../types/auth";

export async function login(payload: LoginPayload): Promise<AuthData> {
  return apiRequest<AuthData>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logout(): Promise<void> {
  await apiRequest<null>("/api/auth/logout", {
    method: "POST",
  });
}

export async function register(payload: RegisterPayload): Promise<AuthData> {
  return apiRequest<AuthData>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchPasswordHint(
  employeeId: string
): Promise<{ passwordHint: string | null }> {
  const query = new URLSearchParams({ employeeId: employeeId.trim() });
  return apiRequest<{ passwordHint: string | null }>(
    `/api/auth/password-hint?${query.toString()}`
  );
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/me");
}

export async function updateProfile(
  payload: UpdateProfilePayload
): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<void> {
  await apiRequest<null>("/api/auth/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateUsername(username: string): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/username", {
    method: "PATCH",
    body: JSON.stringify({ username }),
  });
}
