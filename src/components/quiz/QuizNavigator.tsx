"use client";

import { Flag } from "lucide-react";
import type { Question, QuizAnswer } from "@/types";
import { cn } from "@/lib/utils";

interface QuizNavigatorProps {
  questions: Question[];
  answers: Record<string, QuizAnswer>;
  flagged: Set<string>;
  current: number;
  onJump: (index: number) => void;
}

function isAnswered(value: QuizAnswer) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true; // booleans (true/false) both count as answered
}

/** Per-question status grid for jumping around (Phase 5.4). */
export function QuizNavigator({
  questions,
  answers,
  flagged,
  current,
  onJump,
}: QuizNavigatorProps) {
  const answeredCount = questions.filter((q) => isAnswered(answers[q.id])).length;

  return (
    <div className="space-y-4 rounded-lg border border-border bg-white p-4">
      <div>
        <p className="text-sm font-semibold text-ink">Questions</p>
        <p className="mt-0.5 text-xs text-ink-secondary">
          {answeredCount} of {questions.length} answered
        </p>
      </div>

      <div className="grid grid-cols-5 gap-2 lg:grid-cols-4">
        {questions.map((q, i) => {
          const answered = isAnswered(answers[q.id]);
          const isFlagged = flagged.has(q.id);
          const isCurrent = i === current;
          return (
            <button
              key={q.id}
              onClick={() => onJump(i)}
              aria-label={`Go to question ${i + 1}${answered ? " (answered)" : ""}${isFlagged ? " (flagged)" : ""}`}
              className={cn(
                "relative flex h-10 items-center justify-center rounded-md border text-sm font-semibold transition-colors",
                isCurrent
                  ? "border-brand bg-brand text-white"
                  : answered
                  ? "border-success/40 bg-success/10 text-success"
                  : "border-border bg-white text-ink-secondary hover:border-brand/40 hover:text-ink"
              )}
            >
              {i + 1}
              {isFlagged && (
                <Flag className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-warning text-warning" />
              )}
            </button>
          );
        })}
      </div>

      <ul className="space-y-1.5 text-xs text-ink-secondary">
        <li className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm bg-brand" /> Current
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm border border-success/40 bg-success/10" />{" "}
          Answered
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-sm border border-border bg-white" /> Unanswered
        </li>
        <li className="flex items-center gap-2">
          <Flag className="h-3 w-3 fill-warning text-warning" /> Flagged for review
        </li>
      </ul>
    </div>
  );
}
