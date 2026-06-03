"use client";

import { format } from "date-fns";
import { MessageSquare, Award } from "lucide-react";
import type { AssignmentGrade } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { SafeHtml } from "@/components/ui/safe-html";

interface FeedbackModalProps {
  open: boolean;
  assignment: AssignmentGrade | null;
  onClose: () => void;
}

/** Instructor feedback modal triggered from the grade row (Phase 7.3). */
export function FeedbackModal({ open, assignment, onClose }: FeedbackModalProps) {
  if (!assignment) return null;

  return (
    <Dialog open={open} onClose={onClose} className="max-w-xl">
      <div className="space-y-5">
        <div className="flex items-start gap-3 pr-8">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-ink-secondary">
              Instructor feedback
            </p>
            <h2 className="text-lg font-semibold text-ink">{assignment.name}</h2>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-accent-600" />
            <span className="text-sm font-medium text-ink">Grade</span>
          </div>
          <p className="text-base font-bold text-ink">
            {assignment.grade}{" "}
            <span className="text-sm font-medium text-ink-secondary">/ {assignment.maxGrade}</span>
          </p>
        </div>

        {assignment.feedback ? (
          <SafeHtml
            html={assignment.feedback}
            className="prose prose-sm max-w-none rounded-md border border-border bg-white p-4 text-ink [&_p]:my-2 [&_strong]:font-semibold"
          />
        ) : (
          <p className="text-sm italic text-ink-secondary">
            No written feedback was provided for this submission.
          </p>
        )}

        {assignment.gradedDate && (
          <p className="text-xs text-ink-secondary">
            Graded on {format(new Date(assignment.gradedDate), "PPP")}
          </p>
        )}
      </div>
    </Dialog>
  );
}
