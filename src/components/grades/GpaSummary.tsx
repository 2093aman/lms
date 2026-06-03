"use client";

import { format } from "date-fns";
import { GraduationCap, Sparkles, RefreshCcw } from "lucide-react";
import type { Grades } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STANDING_VARIANT: Record<string, "success" | "accent" | "warning" | "neutral"> = {
  Honours: "accent",
  "Good Standing": "success",
  "Academic Warning": "warning",
};

/** GPA + academic standing card (Phase 7.2). */
export function GpaSummary({ grades }: { grades: Grades }) {
  const variant = STANDING_VARIANT[grades.academicStanding] ?? "neutral";
  const totalCourses = grades.courses.length;
  const gradedCourses = grades.courses.filter((c) => c.overallGrade).length;

  return (
    <Card>
      <CardContent className="grid gap-6 p-6 sm:grid-cols-[1fr_1fr_1fr] sm:p-8">
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand text-white">
            <GraduationCap className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-secondary">Current GPA</p>
            <p className="mt-1 flex items-baseline gap-1.5 text-ink">
              <span className="text-4xl font-bold">{grades.overallGpa.toFixed(1)}</span>
              <span className="text-base font-medium text-ink-secondary">
                / {grades.gpaScale.toFixed(1)}
              </span>
            </p>
          </div>
        </div>

        <div className="sm:border-l sm:border-border sm:pl-6">
          <p className="text-xs uppercase tracking-wide text-ink-secondary">Academic standing</p>
          <Badge variant={variant} className="mt-2 text-sm">
            <Sparkles className="h-3.5 w-3.5" /> {grades.academicStanding}
          </Badge>
          <p className="mt-2 text-xs text-ink-secondary">
            {gradedCourses} of {totalCourses} courses graded
          </p>
        </div>

        <div className="sm:border-l sm:border-border sm:pl-6">
          <p className="text-xs uppercase tracking-wide text-ink-secondary">Last updated</p>
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-ink">
            <RefreshCcw className="h-3.5 w-3.5 text-ink-secondary" />
            {format(new Date(grades.lastUpdated), "PPP")}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {format(new Date(grades.lastUpdated), "p")}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
