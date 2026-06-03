"use client";

import { useAuthStore } from "@/store/authStore";

/** Convenience selector hook for auth state. */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const logout = useAuthStore((s) => s.logout);
  return { user, isAuthenticated, isLoading, logout };
}
