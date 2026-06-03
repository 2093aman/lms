import { cn } from "@/lib/utils";

/** Loading placeholder (Phase 11.4). Use instead of spinners for page-level loads. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-md bg-slate-200/70 skeleton-shimmer",
        className
      )}
    />
  );
}
