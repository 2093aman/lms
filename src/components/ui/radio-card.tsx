"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface RadioCardProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label: React.ReactNode;
  letter?: string;
  description?: React.ReactNode;
  disabled?: boolean;
  size?: "md" | "lg";
}

/**
 * Full-width selectable card used for MCQ and True/False quiz options
 * (Phase 11.3 / 5.3). Whole card is the click target — not a tiny radio dot.
 */
export function RadioCard({
  name,
  value,
  checked,
  onChange,
  label,
  letter,
  description,
  disabled,
  size = "md",
}: RadioCardProps) {
  const id = React.useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "group relative flex cursor-pointer items-center gap-3 rounded-lg border bg-white transition-all",
        size === "lg" ? "px-5 py-5" : "px-4 py-3.5",
        checked
          ? "border-brand bg-brand-50 ring-2 ring-brand/30"
          : "border-border hover:border-brand/40 hover:bg-surface",
        disabled && "cursor-not-allowed opacity-60"
      )}
    >
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      {letter !== undefined ? (
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors",
            checked ? "bg-brand text-white" : "bg-surface text-ink-secondary group-hover:bg-brand-50 group-hover:text-brand"
          )}
        >
          {letter}
        </span>
      ) : (
        <span
          aria-hidden
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            checked ? "border-brand bg-brand text-white" : "border-input"
          )}
        >
          {checked && <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn("block text-sm", size === "lg" && "text-base", checked ? "font-semibold text-ink" : "text-ink")}>
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs text-ink-secondary">{description}</span>
        )}
      </span>
    </label>
  );
}
