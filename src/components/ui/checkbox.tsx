"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  indeterminate?: boolean;
  size?: "sm" | "md";
}

/** Accessible custom-styled checkbox (Phase 11.3). */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { className, label, description, error, indeterminate, id, size = "md", disabled, checked, ...props },
    ref
  ) => {
    const cbId = id || props.name || React.useId();
    const innerRef = React.useRef<HTMLInputElement>(null);

    // Merge the forwarded ref with our internal one so we can set indeterminate.
    React.useImperativeHandle(ref, () => innerRef.current as HTMLInputElement);
    React.useEffect(() => {
      if (innerRef.current) innerRef.current.indeterminate = !!indeterminate;
    }, [indeterminate]);

    const box = size === "sm" ? "h-4 w-4" : "h-5 w-5";
    const icon = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";

    return (
      <div className="w-full">
        <label
          htmlFor={cbId}
          className={cn(
            "group flex items-start gap-2.5",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
          )}
        >
          <span className="relative mt-0.5 inline-flex shrink-0">
            <input
              id={cbId}
              ref={innerRef}
              type="checkbox"
              checked={checked}
              disabled={disabled}
              aria-invalid={!!error}
              aria-describedby={error ? `${cbId}-error` : undefined}
              className="peer sr-only"
              {...props}
            />
            {/* Box */}
            <span
              className={cn(
                "rounded border-2 bg-white transition-colors",
                box,
                error
                  ? "border-danger"
                  : "border-input peer-checked:border-brand peer-indeterminate:border-brand group-hover:border-brand/60",
                "peer-checked:bg-brand peer-indeterminate:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-1"
              )}
            />
            {/* Icon overlay — sibling of peer so peer-checked: works */}
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute inset-0 flex items-center justify-center text-white transition-opacity",
                indeterminate
                  ? "opacity-100"
                  : "opacity-0 peer-checked:opacity-100"
              )}
            >
              {indeterminate ? (
                <Minus className={icon} strokeWidth={3} />
              ) : (
                <Check className={icon} strokeWidth={3} />
              )}
            </span>
          </span>
          {(label || description) && (
            <span className="min-w-0 flex-1">
              {label && <span className="block text-sm text-ink">{label}</span>}
              {description && (
                <span className="mt-0.5 block text-xs text-ink-secondary">{description}</span>
              )}
            </span>
          )}
        </label>
        {error && (
          <p id={`${cbId}-error`} className="mt-1 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";
