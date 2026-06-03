"use client";

import * as React from "react";
import { enCA, frCA, type Locale as DateLocale } from "date-fns/locale";
import type { Locale } from "@/types";
import { en } from "./dictionaries/en";
import { fr } from "./dictionaries/fr";

const DICTIONARIES = { en, fr };
const DATE_LOCALES: Record<Locale, DateLocale> = { en: enCA, fr: frCA };
const LOCALE_COOKIE = "akshar_locale";

export type TranslateVars = Record<string, string | number>;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, vars?: TranslateVars) => string;
  dateLocale: DateLocale;
}

const I18nContext = React.createContext<I18nContextValue | null>(null);

function walk(obj: unknown, parts: string[]): unknown {
  return parts.reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

function interpolate(template: string, vars?: TranslateVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    name in vars ? String(vars[name]) : `{${name}}`
  );
}

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
    }
  }, []);

  // Keep <html lang="…"> in sync (Phase 12.1: assistive tech needs the right lang).
  React.useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = React.useCallback(
    (key: string, vars?: TranslateVars) => {
      const parts = key.split(".");
      const fromActive = walk(DICTIONARIES[locale], parts);
      const value =
        typeof fromActive === "string" ? fromActive : (walk(DICTIONARIES.en, parts) as string | undefined);
      if (typeof value !== "string") {
        if (process.env.NODE_ENV !== "production") {
          // eslint-disable-next-line no-console
          console.warn(`[i18n] missing key: ${key}`);
        }
        return key;
      }
      return interpolate(value, vars);
    },
    [locale]
  );

  const value = React.useMemo<I18nContextValue>(
    () => ({ locale, setLocale, t, dateLocale: DATE_LOCALES[locale] }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useT() {
  const ctx = React.useContext(I18nContext);
  if (!ctx) throw new Error("useT must be used inside <I18nProvider>");
  return ctx;
}
