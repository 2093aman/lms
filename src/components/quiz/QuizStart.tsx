"use client";

import Link from "next/link";
import { format } from "date-fns";
import {
  Clock,
  Target,
  RotateCcw,
  ListChecks,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import type { Quiz, QuizAttempt } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

interface QuizStartProps {
  quiz: Quiz;
  history: QuizAttempt[];
  courseId: string;
  onStart: () => void;
}

/** Quiz pre-flight screen (Phase 5.2). */
export function QuizStart({ quiz, history, courseId, onStart }: QuizStartProps) {
  const attemptsRemaining = Math.max(0, quiz.attemptsAllowed - quiz.attemptsUsed);
  const outOfAttempts = attemptsRemaining === 0;

  const facts = [
    { icon: ListChecks, label: "Questions", value: String(quiz.questions.length) },
    { icon: Target, label: "Pass mark", value: `${quiz.passMark}%` },
    ...(quiz.timeLimitMinutes
      ? [{ icon: Clock, label: "Time limit", value: `${quiz.timeLimitMinutes} min` }]
      : []),
    {
      icon: RotateCcw,
      label: "Attempts",
      value: `${quiz.attemptsUsed} of ${quiz.attemptsAllowed} used`,
    },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardContent className="space-y-5 p-6 lg:p-8">
          <div>
            <Badge variant="info">Quiz</Badge>
            <h2 className="mt-3 text-2xl font-bold text-ink">{quiz.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{quiz.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-lg border border-border bg-surface px-3 py-3">
                <Icon className="mb-2 h-4 w-4 text-brand" />
                <p className="text-xs text-ink-secondary">{label}</p>
                <p className="text-sm font-semibold text-ink">{value}</p>
              </div>
            ))}
          </div>

          {outOfAttempts && (
            <div className="flex items-start gap-3 rounded-md border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>You have used all your attempts for this quiz.</p>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Link href={ROUTES.course(courseId)}>
              <Button variant="ghost">Back to course</Button>
            </Link>
            <Button size="lg" onClick={onStart} disabled={outOfAttempts}>
              {quiz.attemptsUsed > 0 ? "Start new attempt" : "Start quiz"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {history.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <h3 className="text-base font-semibold text-ink">Past attempts</h3>
            <ul className="mt-4 divide-y divide-border">
              {history.map((a) => (
                <li key={a.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">Attempt {a.attemptNumber}</p>
                    <p className="text-xs text-ink-secondary">
                      {format(new Date(a.attemptedAt), "PPP · p")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm tabular-nums text-ink">
                      {a.score} / {a.totalAutoGraded}{" "}
                      <span className="text-ink-secondary">({a.percent}%)</span>
                    </p>
                    <Badge variant={a.passed ? "success" : "error"}>
                      {a.passed ? "Passed" : "Failed"}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
