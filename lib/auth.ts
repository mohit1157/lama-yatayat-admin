import { api } from "./api";
import { AuthResponse } from "./types";

export async function login(email: string, password: string) {
  const res = await api.post<AuthResponse>("/api/v1/auth/login", {
    email,
    password,
  });
  if (res.success && res.data) {
    localStorage.setItem("access_token", res.data.access_token);
    localStorage.setItem("refresh_token", res.data.refresh_token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    return res.data;
  }
  throw new Error(res.error || "Login failed");
}

export function logout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
  window.location.href = "/login";
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("access_token");
}

export function getUser() {
  if (typeof window === "undefined") return null;
  const data = localStorage.getItem("user");
  return data ? JSON.parse(data) : null;
}
