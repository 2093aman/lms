"use client";

import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { api, ApiError } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PasswordRulesChecklist } from "@/components/auth/PasswordRulesChecklist";
import { newPasswordSchema } from "@/lib/password-rules";

const schema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type FormValues = z.infer<typeof schema>;

/** Change-password block with full client-side rule list (Phase 10.2). */
export function ChangePasswordSection() {
  const [authError, setAuthError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const newPassword = watch("newPassword");

  const changeMutation = useMutation({
    meta: { skipGlobalError: true },
    mutationFn: (values: FormValues) =>
      api.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      }),
    onSuccess: () => {
      toast.success("Password updated successfully");
      reset();
      setAuthError(null);
    },
    onError: (err) => {
      if (err instanceof ApiError && err.status === 401) {
        setAuthError("Current password is incorrect");
      } else {
        toast.error("Couldn't change your password. Please try again.");
      }
    },
  });

  const onSubmit = (values: FormValues) => {
    setAuthError(null);
    changeMutation.mutate(values);
  };

  return (
    <Card>
      <CardContent className="space-y-5 p-6 lg:p-8">
        <header>
          <h3 className="text-lg font-semibold text-ink">Change password</h3>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Choose a strong password that you don&apos;t use anywhere else.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword?.message ?? authError ?? undefined}
            {...register("currentPassword", {
              onChange: () => setAuthError(null),
            })}
          />

          <Input
            label="New password"
            type="password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register("newPassword")}
          />

          {/* Live rule checklist */}
          <PasswordRulesChecklist password={newPassword} />

          <Input
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <div className="flex justify-end pt-1">
            <Button type="submit" loading={isSubmitting || changeMutation.isPending}>
              Update password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

