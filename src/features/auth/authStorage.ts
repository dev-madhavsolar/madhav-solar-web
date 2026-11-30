import type { AdminUser } from "./types";

const STORAGE_KEY = "madhav-admin-auth";

export interface StoredAuth {
  accessToken: string;
  admin: AdminUser;
}

export function loadAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAuth) : null;
  } catch {
    return null;
  }
}

export function saveAuth(auth: StoredAuth) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // localStorage unavailable (private browsing, quota): the session just won't
    // survive a reload.
  }
}

export function clearAuth() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored means nothing to clear.
  }
}
