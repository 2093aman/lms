"use client";

import { Check, X } from "lucide-react";
import { PASSWORD_RULES } from "@/lib/password-rules";
import { cn } from "@/lib/utils";

/** Live ✓/✗ checklist of password requirements — used wherever a new password is set. */
export function PasswordRulesChecklist({ password }: { password: string }) {
  return (
    <ul className="grid grid-cols-1 gap-1.5 rounded-md bg-surface px-3 py-2.5 sm:grid-cols-2">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(password);
        return (
          <li
            key={r.label}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              ok ? "text-success" : "text-ink-secondary"
            )}
          >
            {ok ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            {r.label}
          </li>
        );
      })}
    </ul>
  );
}
