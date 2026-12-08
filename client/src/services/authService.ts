import { apiRequest } from "./api";
import type { AuthData, AuthUser, LoginPayload } from "../types/auth";

export async function login(payload: LoginPayload): Promise<AuthData> {
  return apiRequest<AuthData>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  return apiRequest<AuthUser>("/api/auth/me");
}
