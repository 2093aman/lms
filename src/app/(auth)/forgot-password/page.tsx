"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { ROUTES } from "@/constants";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
});
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: "onBlur" });

  const onSubmit = async (values: FormValues) => {
    try {
      await api.forgotPassword(values.email);
      setSent(true);
    } catch {
      toast.error("Something went wrong, please try again");
    }
  };

  const backLink = (
    <Link
      href={ROUTES.login}
      className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
    >
      <ArrowLeft className="h-4 w-4" /> Back to login
    </Link>
  );

  if (sent) {
    return (
      <AuthShell>
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
            <MailCheck className="h-7 w-7 text-success" />
          </div>
          <h2 className="text-2xl font-bold text-ink">Check your inbox</h2>
          <p className="mt-2 text-sm text-ink-secondary">
            If an account exists for <span className="font-medium text-ink">{getValues("email")}</span>,
            a reset link has been sent. Please follow the instructions in the email.
          </p>
          {backLink}
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ink">Forgot password?</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Enter your email and we&apos;ll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@aksharacademy.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Send reset link
        </Button>
      </form>

      {backLink}
    </AuthShell>
  );
}
