"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, type Query, type Mutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ApiError } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";

/**
 * Globally maps API errors to user-facing behaviour per Phase 11.4:
 *   401 → clear auth + redirect to /login
 *   403 → toast + redirect to /dashboard
 *   404 → redirect to /not-found
 *   500 / other → generic toast (never leak technical details)
 *
 * Queries/mutations can opt out via `meta: { skipGlobalError: true }` when they
 * want to render an inline error UI instead.
 */
export function ApiErrorHandler() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  // Track which (queryHash | mutationId) + status combos we've already handled
  // so a query re-rendering with the same error doesn't fire multiple toasts.
  const handledRef = React.useRef<Set<string>>(new Set());

  React.useEffect(() => {
    const handle = (error: unknown, key: string, skip?: boolean) => {
      if (!(error instanceof ApiError) || skip) return;
      if (handledRef.current.has(key)) return;
      handledRef.current.add(key);

      switch (error.status) {
        case 401:
          logout();
          router.replace(ROUTES.login);
          toast.error("Your session has expired. Please sign in again.");
          break;
        case 403:
          toast.error("You do not have access to this content");
          router.replace(ROUTES.dashboard);
          break;
        case 404:
          router.replace("/not-found");
          break;
        default:
          // 500 and anything else — generic, never leak details.
          toast.error("Something went wrong. Please try again.");
      }
    };

    const queryUnsub = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== "updated") return;
      const q = event.query as Query;
      if (q.state.status !== "error" || !q.state.error) return;
      const skip = (q.meta as { skipGlobalError?: boolean } | undefined)?.skipGlobalError;
      handle(q.state.error, `q:${q.queryHash}:${q.state.errorUpdatedAt}`, skip);
    });

    const mutationUnsub = queryClient.getMutationCache().subscribe((event) => {
      if (event.type !== "updated") return;
      const m = event.mutation as Mutation | undefined;
      if (!m || m.state.status !== "error" || !m.state.error) return;
      const skip = (m.meta as { skipGlobalError?: boolean } | undefined)?.skipGlobalError;
      handle(m.state.error, `m:${m.mutationId}:${m.state.submittedAt}`, skip);
    });

    return () => {
      queryUnsub();
      mutationUnsub();
    };
  }, [queryClient, router, logout]);

  return null;
}
