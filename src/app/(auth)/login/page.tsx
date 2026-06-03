"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { api, ApiError } from "@/lib/api";
import { safeRedirect } from "@/lib/auth";
import { useT } from "@/i18n/I18nProvider";
import { ROUTES } from "@/constants";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  return (
    <AuthShell>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useT();
  const { isAuthenticated, isLoading, setUser } = useAuthStore();
  const [authError, setAuthError] = useState<string | null>(null);

  const redirect = safeRedirect(params.get("redirect"), ROUTES.dashboard);

  // Never show the login page to an authenticated user (Phase 1.2).
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace(redirect);
  }, [isAuthenticated, isLoading, redirect, router]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { email: "aarav.sharma@student.aksharacademy.com", password: "", remember: true },
  });

  const onSubmit = async (values: FormValues) => {
    setAuthError(null);
    try {
      // Backend sets the HTTP-only auth cookie on success; no token to handle.
      const user = await api.login(values.email, values.password);
      setUser(user);
      toast.success(
        t("auth.welcomeBack", { name: user.firstName || user.name.split(" ")[0] })
      );
      router.replace(redirect);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 400)) {
        setAuthError(t("auth.invalidCredentials"));
      } else {
        toast.error(t("auth.genericError"));
      }
    }
  };

  return (
    <>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ink">{t("auth.signIn")}</h2>
        <p className="mt-1 text-sm text-ink-secondary">{t("auth.signInSubtitle")}</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label={t("auth.email")}
          type="email"
          autoComplete="email"
          placeholder="you@aksharacademy.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Input
          label={t("auth.password")}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-ink-secondary">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input text-brand focus:ring-brand"
              {...register("remember")}
            />
            {t("auth.rememberMe")}
          </label>
          <Link
            href={ROUTES.forgotPassword}
            className="text-sm font-medium text-brand hover:underline"
          >
            {t("auth.forgotPassword")}
          </Link>
        </div>

        {authError && (
          <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {authError}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          {t("auth.signIn")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        New to Akshar Academy?{" "}
        <Link href={ROUTES.register} className="font-medium text-brand hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
