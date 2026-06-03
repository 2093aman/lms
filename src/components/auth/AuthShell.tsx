"use client";

import * as React from "react";
import { GraduationCap, BookOpen, Award, BarChart3 } from "lucide-react";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useT } from "@/i18n/I18nProvider";

/** Full-screen split layout shared by login & forgot-password (Phase 1.2). */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const { t } = useT();
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Branded panel */}
      <div className="relative hidden overflow-hidden bg-brand lg:flex lg:w-1/2 lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #D1991A 0, transparent 35%), radial-gradient(circle at 80% 70%, #fff 0, transparent 30%)",
          }}
        />
        <div className="relative z-10 p-12">
          <div className="flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-bold leading-tight">Akshar Academy</p>
              <p className="text-xs text-white/70">Learning Management System</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 px-12 pb-4">
          <h1 className="max-w-md text-3xl font-bold leading-snug text-white">
            {t("auth.keepLearning")}
          </h1>
          <p className="mt-3 max-w-md text-white/70">{t("auth.tagline")}</p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4 p-12 text-white/90">
          {[
            { icon: BookOpen, label: t("auth.interactiveCourses") },
            { icon: BarChart3, label: t("auth.progressTracking") },
            { icon: Award, label: t("auth.certificates") },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
              <Icon className="mb-2 h-5 w-5 text-accent" />
              <p className="text-xs font-medium">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div className="relative flex flex-1 items-center justify-center bg-white px-6 py-12">
        <div className="absolute right-6 top-6">
          <LanguageSwitcher />
        </div>

        {/* Mobile logo */}
        <div className="absolute left-6 top-6 flex items-center gap-2 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="font-bold text-brand">Akshar Academy</span>
        </div>

        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
