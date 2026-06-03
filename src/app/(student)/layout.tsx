"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { ErrorBoundary } from "@/components/layout/ErrorBoundary";
import { ApiErrorHandler } from "@/components/layout/ApiErrorHandler";
import { PageSpinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants";

export default function StudentAreaLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading } = useAuthStore();

  // Client-side guard complements the cookie-based middleware (Phase 1.4).
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`${ROUTES.login}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-surface">
        <PageSpinner label="Loading your workspace…" />
      </div>
    );
  }

  return (
    <StudentLayout>
      <ApiErrorHandler />
      <ErrorBoundary>{children}</ErrorBoundary>
    </StudentLayout>
  );
}
