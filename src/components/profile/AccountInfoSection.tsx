"use client";

import { format } from "date-fns";
import { CalendarDays, BookOpen, Globe } from "lucide-react";
import toast from "react-hot-toast";
import type { Locale, User } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useT } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

/** Read-only account details + language preference selector (Phase 10.2). */
export function AccountInfoSection({ user }: { user: User }) {
  const { locale, setLocale, t, dateLocale } = useT();

  const onLocaleChange = (value: Locale) => {
    setLocale(value);
    // Toast is shown in the NEW language by calling t after the locale change.
    setTimeout(() => toast.success(value === "fr" ? "Langue mise à jour — Français" : "Language updated — English"), 0);
  };

  return (
    <Card>
      <CardContent className="space-y-5 p-6 lg:p-8">
        <header>
          <h3 className="text-lg font-semibold text-ink">Account information</h3>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Read-only details and your language preference.
          </p>
        </header>

        <div className="grid gap-3 sm:grid-cols-2">
          <InfoRow icon={CalendarDays} label={locale === "fr" ? "Compte créé" : "Account created"}>
            {user.createdAt
              ? format(new Date(user.createdAt), "PPP", { locale: dateLocale })
              : "—"}
          </InfoRow>
          <InfoRow icon={BookOpen} label={locale === "fr" ? "Cours inscrits" : "Courses enrolled"}>
            {user.enrolledCourses ?? 0}
          </InfoRow>
        </div>

        <div className="grid items-end gap-3 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink">
              <Globe className="h-4 w-4 text-brand" /> {t("profile.languagePreference")}
            </p>
            <p className="text-xs text-ink-secondary">{t("profile.languageDescription")}</p>
          </div>
          <Select
            aria-label={t("profile.languagePreference")}
            value={locale}
            onChange={(e) => onLocaleChange(e.target.value as Locale)}
            options={[
              { value: "en", label: t("profile.english") },
              { value: "fr", label: t("profile.french") },
            ]}
          />
        </div>
      </CardContent>
    </Card>
  );
}

function InfoRow({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: typeof CalendarDays;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-2.5", className)}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-brand">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-ink-secondary">{label}</p>
        <p className="truncate text-sm font-medium text-ink">{children}</p>
      </div>
    </div>
  );
}
