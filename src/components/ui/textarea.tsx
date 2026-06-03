"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  /** Show a character counter (uses maxLength when present). */
  showCounter?: boolean;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ className, label, error, helperText, showCounter, id, maxLength, value, defaultValue, ...props }, ref) => {
    const taId = id || props.name || React.useId();
    const [internal, setInternal] = React.useState<string>(
      typeof value === "string" ? value : typeof defaultValue === "string" ? defaultValue : ""
    );
    const length = (typeof value === "string" ? value : internal).length;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={taId} className="mb-1.5 block text-sm font-medium text-ink">
            {label}
          </label>
        )}
        <textarea
          id={taId}
          ref={ref}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={!!error}
          aria-describedby={error ? `${taId}-error` : undefined}
          onChange={(e) => {
            if (typeof value !== "string") setInternal(e.target.value);
            props.onChange?.(e);
          }}
          className={cn(
            "flex min-h-[88px] w-full resize-y rounded-md border bg-white px-3 py-2 text-sm text-ink shadow-sm transition-colors placeholder:text-ink-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50",
            error ? "border-danger focus-visible:ring-danger" : "border-input",
            className
          )}
          {...props}
        />
        <div className="mt-1 flex items-start justify-between gap-3">
          <div className="min-h-[1rem] flex-1">
            {error ? (
              <p id={`${taId}-error`} className="text-xs text-danger">
                {error}
              </p>
            ) : helperText ? (
              <p className="text-xs text-ink-secondary">{helperText}</p>
            ) : null}
          </div>
          {showCounter && (
            <span className="shrink-0 text-xs tabular-nums text-ink-secondary">
              {length}
              {maxLength ? ` / ${maxLength}` : ""}
            </span>
          )}
        </div>
      </div>
    );
  }
);
TextArea.displayName = "TextArea";
