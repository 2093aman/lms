"use client";

import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useAuthStore } from "@/store/authStore";
import { I18nProvider } from "@/i18n/I18nProvider";
import type { Locale } from "@/types";

function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  React.useEffect(() => {
    // On app mount, hydrate auth from the cookie via GET /api/auth/me (Phase 1.1).
    checkAuth();
  }, [checkAuth]);
  return <>{children}</>;
}

export function Providers({
  children,
  initialLocale = "en",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [client] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { refetchOnWindowFocus: false, retry: 1 },
        },
      })
  );

  return (
    <QueryClientProvider client={client}>
      <I18nProvider initialLocale={initialLocale}>
        <AuthBootstrap>{children}</AuthBootstrap>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#1A1A2E",
              color: "#fff",
              fontSize: "14px",
              borderRadius: "10px",
            },
            success: { iconTheme: { primary: "#27AE60", secondary: "#fff" } },
            error: { iconTheme: { primary: "#C0392B", secondary: "#fff" } },
          }}
        />
      </I18nProvider>
    </QueryClientProvider>
  );
}
