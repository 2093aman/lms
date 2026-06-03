"use client";

import { Globe } from "lucide-react";
import type { Locale } from "@/types";
import { useT } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

/** EN / FR switcher (Phase 12.2). Live-switches the UI via the i18n context. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useT();

  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-white/80 p-0.5 text-xs font-medium",
        className
      )}
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 text-ink-secondary" aria-hidden />
      {(["en", "fr"] as Locale[]).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={cn(
            "rounded-full px-2 py-0.5 uppercase transition-colors",
            locale === l ? "bg-brand text-white" : "text-ink-secondary hover:text-ink"
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
