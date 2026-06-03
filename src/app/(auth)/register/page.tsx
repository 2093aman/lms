"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordRulesChecklist } from "@/components/auth/PasswordRulesChecklist";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/authStore";
import { api, ApiError } from "@/lib/api";
import { newPasswordSchema } from "@/lib/password-rules";
import { ROUTES } from "@/constants";

const schema = z
  .object({
    firstName: z
      .string()
      .min(1, "First name is required")
      .max(60, "First name is too long"),
    lastName: z
      .string()
      .min(1, "Last name is required")
      .max(60, "Last name is too long"),
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, setUser } = useAuthStore();
  const [authError, setAuthError] = useState<string | null>(null);

  // Never show register to an authenticated user.
  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace(ROUTES.dashboard);
  }, [isAuthenticated, isLoading, router]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  const onSubmit = async (values: FormValues) => {
    setAuthError(null);
    try {
      // Backend auto-logs-in: sets the HTTP-only cookie and returns the user.
      const user = await api.register({
        email: values.email,
        password: values.password,
        firstName: values.firstName,
        lastName: values.lastName,
      });
      setUser(user);
      toast.success(`Welcome, ${user.firstName}!`);
      router.replace(ROUTES.dashboard);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 400 || err.status === 409)) {
        setAuthError(err.message || "We couldn't create your account.");
      } else {
        toast.error("Something went wrong, please try again");
      }
    }
  };

  return (
    <AuthShell>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-ink">Create your account</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Get started with Akshar Academy in under a minute.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="First name"
            autoComplete="given-name"
            placeholder="Aarav"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <Input
            label="Last name"
            autoComplete="family-name"
            placeholder="Sharma"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@aksharacademy.com"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register("password")}
        />

        <PasswordRulesChecklist password={password} />

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {authError && (
          <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {authError}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-secondary">
        Already have an account?{" "}
        <Link href={ROUTES.login} className="font-medium text-brand hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
