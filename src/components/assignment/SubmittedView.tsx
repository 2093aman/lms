"use client";

import { format } from "date-fns";
import {
  CheckCircle2,
  Hourglass,
  Download,
  FileText,
  MessageSquare,
  Award,
} from "lucide-react";
import type { Assignment } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SafeHtml } from "@/components/ui/safe-html";

export function SubmittedView({ assignment }: { assignment: Assignment }) {
  const s = assignment.submission!;
  const isGraded = typeof assignment.grade === "number";

  return (
    <div className="space-y-5">
      {/* Status banner */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={
                "flex h-11 w-11 items-center justify-center rounded-full " +
                (isGraded ? "bg-success/10 text-success" : "bg-warning/10 text-warning")
              }
            >
              {isGraded ? <CheckCircle2 className="h-5 w-5" /> : <Hourglass className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                {isGraded ? "Graded" : "Submitted — awaiting grade"}
              </p>
              <p className="text-xs text-ink-secondary">
                Submitted on {format(new Date(s.submittedAt), "PPP · p")}
              </p>
            </div>
          </div>
          <Badge variant={isGraded ? "success" : "warning"}>
            {isGraded ? "Graded" : "Pending"}
          </Badge>
        </CardContent>
      </Card>

      {/* Grade + feedback (Phase 6.4 / 7) */}
      {isGraded && (
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent/15 text-accent-600">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-secondary">Grade</p>
                <p className="text-2xl font-bold text-ink">
                  {assignment.grade} <span className="text-base font-medium text-ink-secondary">/ {assignment.maxGrade ?? 100}</span>
                </p>
              </div>
            </div>
            {assignment.feedback && (
              <div>
                <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink">
                  <MessageSquare className="h-4 w-4 text-brand" /> Instructor feedback
                </p>
                <SafeHtml
                  html={assignment.feedback}
                  className="prose prose-sm max-w-none rounded-md border border-border bg-surface p-4 text-ink [&_p]:my-2"
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* What you submitted */}
      <Card>
        <CardContent className="space-y-5 p-6">
          <h3 className="text-base font-semibold text-ink">What you submitted</h3>

          {s.fileName && (
            <div className="flex items-center gap-3 rounded-md border border-border bg-white p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-50 text-brand">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink">{s.fileName}</p>
                <p className="text-xs text-ink-secondary">Attached file</p>
              </div>
              <a href={s.fileUrl || "#"} download={s.fileName} className="shrink-0">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </a>
            </div>
          )}

          {s.text && (
            <div>
              <p className="mb-2 text-xs uppercase tracking-wide text-ink-secondary">
                Written response
              </p>
              <SafeHtml
                html={s.text}
                className="prose prose-sm max-w-none rounded-md border border-border bg-white p-4 text-ink [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
              />
            </div>
          )}

          {!assignment.allowResubmission && !isGraded && (
            <p className="text-xs text-ink-secondary">
              Your instructor will review your submission shortly. You&apos;ll be notified when it&apos;s
              graded.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
