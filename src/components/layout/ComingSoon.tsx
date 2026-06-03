import type { LucideIcon } from "lucide-react";
import { CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/** Placeholder for pages scheduled in a later phase (built tomorrow). */
export function ComingSoon({
  icon: Icon,
  title,
  phase,
  description,
}: {
  icon: LucideIcon;
  title: string;
  phase: string;
  description: string;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-lg border border-dashed border-border bg-white px-6 py-20 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand">
        <Icon className="h-8 w-8" />
      </div>
      <Badge variant="info" className="mb-3">
        <CalendarClock className="h-3.5 w-3.5" /> {phase}
      </Badge>
      <h2 className="text-2xl font-bold text-ink">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-ink-secondary">{description}</p>
      <p className="mt-6 text-xs text-ink-secondary">
        Scheduled for the next development session.
      </p>
    </div>
  );
}
