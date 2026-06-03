"use client";

import { format } from "date-fns";
import { GraduationCap } from "lucide-react";
import type { CourseStatus, Transcript } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<CourseStatus, string> = {
  completed: "Completed",
  in_progress: "In Progress",
  not_started: "Not Started",
};
const STATUS_VARIANT: Record<CourseStatus, "success" | "warning" | "neutral"> = {
  completed: "success",
  in_progress: "warning",
  not_started: "neutral",
};

function gradeVariant(grade?: string) {
  if (!grade) return "neutral" as const;
  if (/^A/.test(grade)) return "success" as const;
  if (/^B/.test(grade)) return "info" as const;
  if (/^C/.test(grade)) return "warning" as const;
  return "error" as const;
}

/** On-screen preview of the transcript (Phase 8.3). PDF is generated on the backend. */
export function TranscriptPreview({ transcript }: { transcript: Transcript }) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white shadow-sm">
      {/* Letterhead */}
      <div className="flex items-center justify-between gap-4 border-b border-border bg-gradient-to-br from-brand-50 to-white px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-bold text-brand">Akshar Academy</p>
            <p className="text-xs text-ink-secondary">Official Academic Transcript</p>
          </div>
        </div>
        <div className="text-right text-xs text-ink-secondary">
          <p>Generated</p>
          <p className="font-medium text-ink">{format(new Date(transcript.generatedAt), "PP")}</p>
        </div>
      </div>

      {/* Student block */}
      <div className="grid gap-4 border-b border-border px-6 py-5 sm:grid-cols-3">
        <Field label="Student name" value={transcript.studentName} />
        <Field label="Student ID" value={transcript.studentId} mono />
        <Field label="Program" value={transcript.programName} />
      </div>

      {/* Course table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead className="bg-surface/60">
            <tr>
              {["Course", "Category", "Status", "Credits", "Grade"].map((c, i) => (
                <th
                  key={c}
                  scope="col"
                  className={cn(
                    "px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary",
                    i >= 3 && "text-right"
                  )}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transcript.rows.map((row) => (
              <tr key={row.courseId} className="hover:bg-surface/40">
                <td className="px-6 py-3 align-middle">
                  <div className="font-medium text-ink">{row.courseName}</div>
                  {row.completedDate && (
                    <div className="mt-0.5 text-xs text-ink-secondary">
                      Completed {format(new Date(row.completedDate), "PP")}
                    </div>
                  )}
                </td>
                <td className="px-6 py-3 align-middle text-ink-secondary">{row.category}</td>
                <td className="px-6 py-3 align-middle">
                  <Badge variant={STATUS_VARIANT[row.status]}>{STATUS_LABEL[row.status]}</Badge>
                </td>
                <td className="px-6 py-3 align-middle text-right tabular-nums text-ink">
                  {row.credits}
                </td>
                <td className="px-6 py-3 align-middle text-right">
                  {row.grade ? (
                    <Badge variant={gradeVariant(row.grade)}>{row.grade}</Badge>
                  ) : (
                    <span className="text-ink-secondary">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer summary */}
      <div className="grid gap-4 border-t border-border bg-surface/40 px-6 py-5 sm:grid-cols-3">
        <Field
          label="Overall GPA"
          value={`${transcript.overallGpa.toFixed(1)} / ${transcript.gpaScale.toFixed(1)}`}
        />
        <Field label="Academic standing" value={transcript.academicStanding} />
        <Field
          label="Total credits"
          value={`${transcript.rows
            .filter((r) => r.status === "completed")
            .reduce((sum, r) => sum + r.credits, 0)} of ${transcript.totalCredits}`}
        />
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-ink-secondary">{label}</p>
      <p className={cn("mt-0.5 text-sm font-semibold text-ink", mono && "font-mono")}>{value}</p>
    </div>
  );
}
