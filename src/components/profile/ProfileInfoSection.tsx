"use client";

import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Lock } from "lucide-react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AvatarUploader } from "./AvatarUploader";

const schema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name is too long"),
});
type FormValues = z.infer<typeof schema>;

/** Profile information block: avatar + name (editable) + read-only fields (Phase 10.2). */
export function ProfileInfoSection() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { name: user?.name ?? "" },
  });

  // Keep form in sync if user changes externally (e.g. after avatar save).
  React.useEffect(() => {
    if (user?.name) reset({ name: user.name });
  }, [user?.name, reset]);

  const updateMutation = useMutation({
    meta: { skipGlobalError: true },
    mutationFn: (values: FormValues) => api.updateProfile({ name: values.name }),
    onSuccess: (updated) => {
      setUser(updated);
      reset({ name: updated.name });
      toast.success("Profile updated");
    },
    onError: () => toast.error("Couldn't update your profile. Please try again."),
  });

  return (
    <Card>
      <CardContent className="space-y-6 p-6 lg:p-8">
        <header>
          <h3 className="text-lg font-semibold text-ink">Profile information</h3>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Your photo and name appear across the LMS.
          </p>
        </header>

        <AvatarUploader />

        <form onSubmit={handleSubmit((v) => updateMutation.mutate(v))} className="space-y-4">
          <Input
            label="Full name"
            placeholder="Your full name"
            error={errors.name?.message}
            {...register("name")}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <ReadOnlyField label="Student ID" value={user?.studentId ?? ""} mono />
            <ReadOnlyField label="Email" value={user?.email ?? ""} />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!isDirty}
              loading={updateMutation.isPending}
            >
              Update
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ReadOnlyField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      <div className="flex h-10 items-center justify-between gap-2 rounded-md border border-input bg-surface px-3 text-sm text-ink-secondary">
        <span className={mono ? "font-mono text-ink" : "text-ink"}>{value}</span>
        <Lock className="h-3.5 w-3.5 shrink-0" aria-label="Read only" />
      </div>
    </div>
  );
}
