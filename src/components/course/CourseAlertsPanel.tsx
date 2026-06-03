"use client";

import Link from "next/link";
import { Bell, ArrowRight } from "lucide-react";
import type { CourseDetail, Module } from "@/types";
import {
  ALERT_TINT_CLASS,
  buildCourseAlerts,
} from "@/lib/course-alerts";
import { cn } from "@/lib/utils";

interface CourseAlertsPanelProps {
  course: CourseDetail;
  /** When provided, the "Jump to next module" button switches in-page via this. */
  onJump?: (module: Module) => void;
}

export function CourseAlertsPanel({ course, onJump }: CourseAlertsPanelProps) {
  const rows = buildCourseAlerts(course);
  const nextModule = rows.find((r) => r.nextModule)?.nextModule;

  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
        <Bell className="h-4 w-4 text-brand" /> Course alerts
      </h3>
      <ul className="mt-3 space-y-2">
        {rows.map((row) => {
          const Inner = (
            <div
              className={cn(
                "flex items-start gap-3 rounded-md border border-border bg-white p-3 transition-shadow",
                row.href && "cursor-pointer hover:border-brand/30 hover:shadow-sm"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-md",
                  ALERT_TINT_CLASS[row.tint]
                )}
              >
                <row.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium leading-snug text-ink">{row.title}</p>
                {row.description && (
                  <p className="mt-0.5 text-xs leading-snug text-ink-secondary">
                    {row.description}
                  </p>
                )}
              </div>
              {row.href && <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-secondary" />}
            </div>
          );
          return (
            <li key={row.id}>
              {row.href ? <Link href={row.href}>{Inner}</Link> : Inner}
            </li>
          );
        })}
      </ul>

      {nextModule && onJump && (
        <button
          onClick={() => onJump(nextModule)}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
        >
          Jump to next module <ArrowRight className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
