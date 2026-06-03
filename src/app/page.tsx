"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/constants";
import { PageSpinner } from "@/components/ui/spinner";

/** Entry point: send users to the dashboard or login based on auth state. */
export default function RootPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;
    router.replace(isAuthenticated ? ROUTES.dashboard : ROUTES.login);
  }, [isAuthenticated, isLoading, router]);

  return <PageSpinner label="Starting Akshar Academy…" />;
}
