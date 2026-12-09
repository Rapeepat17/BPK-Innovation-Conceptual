import { apiRequest } from "./api";
import type {
  AuthData,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from "../types/auth";

export async function login(payload: LoginPayload): Promise<AuthData> {
  return apiRequest<AuthData>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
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
