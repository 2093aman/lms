"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { ClipboardCheck, FileText, ExternalLink, MessageSquare } from "lucide-react";
import type { AssignmentGrade, CourseGrade } from "@/types";
import { AccordionItem } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

interface CourseGradeRowProps {
  course: CourseGrade;
  defaultOpen?: boolean;
  onViewFeedback: (assignment: AssignmentGrade) => void;
}

function gradeVariant(percentOrLetter: number | string | undefined) {
  if (typeof percentOrLetter === "string") {
    if (/^A/.test(percentOrLetter)) return "success";
    if (/^B/.test(percentOrLetter)) return "info";
    if (/^C/.test(percentOrLetter)) return "warning";
    return "error";
  }
  if (typeof percentOrLetter !== "number") return "neutral";
  if (percentOrLetter >= 85) return "success";
  if (percentOrLetter >= 70) return "info";
  if (percentOrLetter >= 50) return "warning";
  return "error";
}

export function CourseGradeRow({ course, defaultOpen, onViewFeedback }: CourseGradeRowProps) {
  const hasQuizzes = course.quizGrades.length > 0;
  const hasAssignments = course.assignmentGrades.length > 0;
  const totalItems = course.quizGrades.length + course.assignmentGrades.length;

  return (
    <AccordionItem
      defaultOpen={defaultOpen}
      header={
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink sm:text-base">
              {course.courseName}
            </p>
            <p className="text-xs text-ink-secondary">
              {totalItems} graded item{totalItems === 1 ? "" : "s"}
            </p>
          </div>
          {course.overallGrade ? (
            <Badge variant={gradeVariant(course.overallGrade)} className="text-sm">
              {course.overallGrade}
            </Badge>
          ) : (
            <Badge variant="neutral">In progress</Badge>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        {/* Quizzes */}
        <section>
          <SectionHeading icon={ClipboardCheck} label="Quizzes" count={course.quizGrades.length} />
          {hasQuizzes ? (
            <GradeTable
              columns={["Quiz", "Date", "Score", "Status"]}
              rows={course.quizGrades.map((q) => ({
                key: q.quizId,
                cells: [
                  <span key="name" className="font-medium text-ink">
                    {q.name}
                  </span>,
                  <span key="date" className="text-ink-secondary">
                    {format(new Date(q.dateTaken), "PP")}
                  </span>,
                  <span key="score" className="tabular-nums">
                    {q.score} / {q.maxScore}{" "}
                    <span className="text-ink-secondary">({q.percent}%)</span>
                  </span>,
                  <Badge key="status" variant={q.passed ? "success" : "error"}>
                    {q.passed ? "Passed" : "Failed"}
                  </Badge>,
                ],
              }))}
            />
          ) : (
            <p className="text-sm italic text-ink-secondary">No quizzes graded yet.</p>
          )}
        </section>

        {/* Assignments */}
        <section>
          <SectionHeading
            icon={FileText}
            label="Assignments"
            count={course.assignmentGrades.length}
          />
          {hasAssignments ? (
            <GradeTable
              columns={["Assignment", "Submitted", "Grade", ""]}
              rows={course.assignmentGrades.map((a) => ({
                key: a.assignmentId,
                cells: [
                  <span key="name" className="font-medium text-ink">
                    {a.name}
                  </span>,
                  <span key="date" className="text-ink-secondary">
                    {format(new Date(a.submittedDate), "PP")}
                  </span>,
                  <span key="grade" className="tabular-nums">
                    {a.grade}{" "}
                    <span className="text-ink-secondary">/ {a.maxGrade}</span>
                  </span>,
                  <Button
                    key="action"
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewFeedback(a)}
                  >
                    <MessageSquare className="h-3.5 w-3.5" /> View feedback
                  </Button>,
                ],
              }))}
            />
          ) : (
            <EmptyState
              icon={FileText}
              title="No graded assignments yet"
              description="Your instructor hasn't graded any assignments in this course."
              className="py-8"
            />
          )}
        </section>

        <div className="flex justify-end">
          <Link href={ROUTES.course(course.courseId)}>
            <Button variant="ghost" size="sm">
              <ExternalLink className="h-3.5 w-3.5" /> Open course
            </Button>
          </Link>
        </div>
      </div>
    </AccordionItem>
  );
}

function SectionHeading({
  icon: Icon,
  label,
  count,
}: {
  icon: typeof ClipboardCheck;
  label: string;
  count: number;
}) {
  return (
    <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
      <Icon className="h-4 w-4 text-brand" /> {label}
      <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-ink-secondary">
        {count}
      </span>
    </h4>
  );
}

interface RowSpec {
  key: string;
  cells: React.ReactNode[];
}

function GradeTable({ columns, rows }: { columns: string[]; rows: RowSpec[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="min-w-full divide-y divide-border text-sm">
        <thead className="bg-surface/60">
          <tr>
            {columns.map((c, i) => (
              <th
                key={c || i}
                scope="col"
                className={cn(
                  "px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-ink-secondary",
                  i === columns.length - 1 && "text-right"
                )}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-white">
          {rows.map((row) => (
            <tr key={row.key} className="hover:bg-surface/40">
              {row.cells.map((cell, i) => (
                <td
                  key={i}
                  className={cn(
                    "px-4 py-3 align-middle",
                    i === row.cells.length - 1 && "text-right"
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
