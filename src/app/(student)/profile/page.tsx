"use client";

import { useAuth } from "@/hooks/useAuth";
import { ProfileInfoSection } from "@/components/profile/ProfileInfoSection";
import { ChangePasswordSection } from "@/components/profile/ChangePasswordSection";
import { AccountInfoSection } from "@/components/profile/AccountInfoSection";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfilePage() {
  const { user, isLoading } = useAuth();

  if (isLoading || !user) return <ProfileSkeleton />;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-ink">Profile & settings</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Manage how you appear across the LMS and your account preferences.
        </p>
      </div>

      <ProfileInfoSection />
      <ChangePasswordSection />
      <AccountInfoSection user={user} />
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-72 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}
