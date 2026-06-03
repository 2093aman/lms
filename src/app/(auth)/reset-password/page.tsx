"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, CheckCircle2, ArrowLeft } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { PasswordRulesChecklist } from "@/components/auth/PasswordRulesChecklist";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { newPasswordSchema } from "@/lib/password-rules";
import { ROUTES } from "@/constants";

const schema = z
  .object({
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });
type FormValues = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const password = watch("newPassword");

  const onSubmit = async (values: FormValues) => {
    setTokenError(null);
    try {
      await api.resetPassword({ token, newPassword: values.newPassword });
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setTokenError(err.message || "Invalid or expired reset token");
      } else {
        setTokenError("Something went wrong, please try again");
      }
    }
  };

  const backLink = (
    <Link
      href={ROUTES.login}
      className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
    >
      <ArrowLeft className="h-4 w-4" /> Back to sign in
    </Link>
  );

  // Token entirely missing — surface immediately rather than letting the user
  // type a password that can't possibly succeed.
  if (!token) {
    return (
      <div>
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-danger/10">
          <AlertTriangle className="h-7 w-7 text-danger" />
        </div>
        <h2 className="text-2xl font-bold text-ink">Reset link looks broken</h2>
        <p className="mt-2 text-sm text-ink-secondary">
          We couldn&apos;t find a reset token in this link. Please request a new password reset
          email and click the link from there.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Link href={ROUTES.forgotPassword} className="flex-1">
            <Button className="w-full">Send a new reset link</Button>
          </Link>
          <Link href={ROUTES.login} className="flex-1">
            <Button variant="ghost" className="w-full">
              Back to sign in
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
          <CheckCircle2 className="h-7 w-7 text-success" />
        </div>
        <h2 className="text-2xl font-bold text-ink">Password reset</h2>
        <p className="mt-2 text-sm text-ink-secondary">
          Your password has been updated. Sign in with your new password to continue.
        </p>
        <Button className="mt-6 w-full" size="lg" onClick={() => router.push(ROUTES.login)}>
          Go to sign in
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ink">Set a new password</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Choose a strong password you don&apos;t use anywhere else.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />

        <PasswordRulesChecklist password={password} />

        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {tokenError && (
          <div className="rounded-md border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {tokenError}
            {tokenError.toLowerCase().includes("expired") && (
              <>
                {" "}
                <Link href={ROUTES.forgotPassword} className="font-semibold underline">
                  Request a new one
                </Link>
                .
              </>
            )}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Reset password
        </Button>
      </form>

      {backLink}
    </>
  );
}
