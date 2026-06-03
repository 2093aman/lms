"use client";

import Link from "next/link";
import { CheckCircle2, XCircle, Award, AlertCircle, Hourglass } from "lucide-react";
import type { Question, QuizAnswer, QuizSubmitResult } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

function displayAnswer(value: QuizAnswer): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "True" : "False";
  return String(value);
}

interface QuizResultsProps {
  result: QuizSubmitResult;
  questions: Question[];
  courseId: string;
  onRetry?: () => void;
}

/** Post-submission results screen (Phase 5.6). */
export function QuizResults({ result, questions, courseId, onRetry }: QuizResultsProps) {
  const retriesRemain = result.attemptsUsed < result.attemptsAllowed;
  const hasPending = result.perQuestion.some((p) => p.pendingGrading);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Score banner */}
      <Card>
        <CardContent
          className={cn(
            "flex flex-col items-center gap-4 p-8 text-center",
            result.passed ? "bg-success/5" : "bg-danger/5"
          )}
        >
          <div
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full",
              result.passed ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
            )}
          >
            {result.passed ? <Award className="h-8 w-8" /> : <XCircle className="h-8 w-8" />}
          </div>
          <Badge variant={result.passed ? "success" : "error"} className="text-sm">
            {result.passed ? "Passed" : "Did not pass"}
          </Badge>
          <div>
            <p className="text-4xl font-bold text-ink">
              {result.score} / {result.totalAutoGraded}
              <span className="ml-2 text-2xl font-semibold text-ink-secondary">
                ({result.percent}%)
              </span>
            </p>
            <p className="mt-1 text-sm text-ink-secondary">
              Pass mark: {result.passMark}% · Attempt {result.attemptsUsed} of {result.attemptsAllowed}
            </p>
          </div>
          {hasPending && (
            <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
              <Hourglass className="h-3.5 w-3.5" /> Short-answer questions will be graded by your
              instructor and added to your overall mark.
            </p>
          )}
          {!result.passed && !retriesRemain && (
            <p className="flex items-center gap-1.5 text-xs text-danger">
              <AlertCircle className="h-3.5 w-3.5" /> You have used all your attempts.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Per-question review */}
      <div>
        <h3 className="mb-3 text-lg font-semibold text-ink">Question review</h3>
        <div className="space-y-3">
          {questions.map((q, i) => {
            const r = result.perQuestion.find((p) => p.questionId === q.id);
            if (!r) return null;
            const ok = r.correct === true;
            const wrong = r.correct === false;
            return (
              <Card key={q.id}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                        ok && "bg-success/15 text-success",
                        wrong && "bg-danger/15 text-danger",
                        r.pendingGrading && "bg-warning/15 text-warning"
                      )}
                    >
                      {ok && <CheckCircle2 className="h-4 w-4" />}
                      {wrong && <XCircle className="h-4 w-4" />}
                      {r.pendingGrading && <Hourglass className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
                        Question {i + 1}
                      </p>
                      <p className="mt-1 font-medium text-ink">{q.questionText}</p>

                      <dl className="mt-3 space-y-2 text-sm">
                        <div>
                          <dt className="text-xs uppercase tracking-wide text-ink-secondary">
                            Your answer
                          </dt>
                          <dd
                            className={cn(
                              "mt-0.5",
                              ok && "text-success",
                              wrong && "text-danger",
                              !ok && !wrong && "text-ink"
                            )}
                          >
                            {displayAnswer(r.userAnswer)}
                          </dd>
                        </div>
                        {!r.pendingGrading && r.correctAnswer !== undefined && !ok && (
                          <div>
                            <dt className="text-xs uppercase tracking-wide text-ink-secondary">
                              Correct answer
                            </dt>
                            <dd className="mt-0.5 text-success">
                              {displayAnswer(r.correctAnswer as QuizAnswer)}
                            </dd>
                          </div>
                        )}
                        {r.pendingGrading && (
                          <p className="text-xs text-ink-secondary">
                            Awaiting manual grading by your instructor.
                          </p>
                        )}
                      </dl>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        {!result.passed && retriesRemain && onRetry && (
          <Button variant="secondary" size="lg" onClick={onRetry}>
            Try again
          </Button>
        )}
        <Link href={ROUTES.course(courseId)}>
          <Button size="lg">Return to course</Button>
        </Link>
      </div>
    </div>
  );
}
