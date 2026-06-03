"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number; // 0-100
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
}

/** Animated progress bar (Phase 11.3 / 4.6). */
export function Progress({ value, className, barClassName, showLabel }: ProgressProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn("h-2 w-full overflow-hidden rounded-full bg-surface", className)}
      >
        <motion.div
          className={cn("h-full rounded-full bg-accent", barClassName)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
      {showLabel && (
        <span className="w-10 shrink-0 text-right text-xs font-semibold text-ink-secondary">
          {Math.round(pct)}%
        </span>
      )}
    </div>
  );
}
