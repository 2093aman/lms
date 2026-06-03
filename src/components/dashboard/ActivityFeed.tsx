import { CheckCircle2, FileCheck, ClipboardCheck, Award, type LucideIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { ActivityEvent, ActivityType } from "@/types";
import { cn } from "@/lib/utils";

const CONFIG: Record<ActivityType, { icon: LucideIcon; className: string }> = {
  module_completed: { icon: CheckCircle2, className: "bg-success/10 text-success" },
  quiz_submitted: { icon: ClipboardCheck, className: "bg-brand-50 text-brand" },
  assignment_graded: { icon: FileCheck, className: "bg-accent/15 text-accent-600" },
  certificate_earned: { icon: Award, className: "bg-warning/10 text-warning" },
};

export function ActivityFeed({ events }: { events: ActivityEvent[] }) {
  return (
    <ul className="space-y-1">
      {events.map((e, i) => {
        const { icon: Icon, className } = CONFIG[e.type];
        return (
          <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
            {i < events.length - 1 && (
              <span className="absolute left-[18px] top-9 h-[calc(100%-1.5rem)] w-px bg-border" />
            )}
            <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", className)}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 pt-1">
              <p className="text-sm text-ink">{e.description}</p>
              <p className="text-xs text-ink-secondary">
                {formatDistanceToNow(new Date(e.createdAt), { addSuffix: true })}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
