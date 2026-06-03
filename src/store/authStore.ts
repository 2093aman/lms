import { create } from "zustand";
import type { User } from "@/types";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  /** Calls POST /auth/logout, then clears client-side state. */
  logout: () => Promise<void>;
  /** On app mount: hydrate from GET /auth/me; 401 → unauthenticated. */
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: async () => {
    await api.logout();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
  checkAuth: async () => {
    try {
      const user = await api.getMe();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (err) {
      // 401 is the normal "not signed in" path — silently treat as logged out.
      // Any other error (network down, 500) also lands you on /login so the
      // app stays in a sane state until the backend is reachable.
      if (!(err instanceof ApiError)) {
        // eslint-disable-next-line no-console
        if (process.env.NODE_ENV !== "production") console.warn("checkAuth failed", err);
      }
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
