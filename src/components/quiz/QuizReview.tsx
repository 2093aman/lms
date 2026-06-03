"use client";

import { AlertTriangle, Flag, ArrowLeft } from "lucide-react";
import type { Question, QuizAnswer } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function display(value: QuizAnswer) {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value ? "True" : "False";
  if (typeof value === "string" && value.trim().length === 0) return null;
  return String(value);
}

interface QuizReviewProps {
  questions: Question[];
  answers: Record<string, QuizAnswer>;
  flagged: Set<string>;
  onJumpTo: (index: number) => void;
  onSubmit: () => void;
  submitting?: boolean;
}

/** Pre-submission review screen (Phase 5.5). */
export function QuizReview({
  questions,
  answers,
  flagged,
  onJumpTo,
  onSubmit,
  submitting,
}: QuizReviewProps) {
  const unanswered = questions.filter((q) => display(answers[q.id]) === null);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-ink">Review your answers</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Look over everything before submitting. You won&apos;t be able to change your answers after.
        </p>
      </div>

      {unanswered.length > 0 && (
        <div className="flex items-start gap-3 rounded-md border border-warning/30 bg-warning/5 p-3 text-sm text-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            You have <span className="font-semibold">{unanswered.length}</span> unanswered question
            {unanswered.length === 1 ? "" : "s"}.
          </p>
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {questions.map((q, i) => {
              const answer = display(answers[q.id]);
              const isFlagged = flagged.has(q.id);
              return (
                <li key={q.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-semibold text-ink">
                    {i + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-ink">{q.questionText}</p>
                    {answer === null ? (
                      <p className="mt-1 text-sm italic text-warning">Unanswered</p>
                    ) : (
                      <p className="mt-1 line-clamp-2 text-sm text-ink-secondary">{answer}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {isFlagged && (
                      <Badge variant="warning">
                        <Flag className="h-3 w-3 fill-current" /> Flagged
                      </Badge>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => onJumpTo(i)}>
                      Review
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" onClick={() => onJumpTo(questions.length - 1)}>
          <ArrowLeft className="h-4 w-4" /> Back to questions
        </Button>
        <Button onClick={onSubmit} loading={submitting} size="lg">
          Submit quiz
        </Button>
      </div>
    </div>
  );
}
