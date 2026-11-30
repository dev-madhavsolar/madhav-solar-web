import { apiFetch } from "@/lib/api/client";
import type {
  ChangePasswordRequest,
  ChangePasswordResponse,
  LoginRequest,
  LoginResponse,
} from "./types";

export const authApi = {
  login(body: LoginRequest) {
    return apiFetch<LoginResponse>("/auth/admin/login", {
      method: "POST",
      body,
      // A 401 here is a wrong password, not an expired session.
      skipAuthRedirect: true,
    });
  },

  logout(token: string) {
    return apiFetch<void>("/auth/admin/logout", { method: "POST", token });
  },

  changePassword(token: string, body: ChangePasswordRequest) {
    return apiFetch<ChangePasswordResponse>("/admin/me/password", {
      method: "PATCH",
      token,
      body,
    });
  },
};
