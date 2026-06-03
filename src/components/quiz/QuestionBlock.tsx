"use client";

import * as React from "react";
import { Flag } from "lucide-react";
import type { Question, QuizAnswer } from "@/types";
import { RadioCard } from "@/components/ui/radio-card";
import { TextArea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

interface QuestionBlockProps {
  question: Question;
  index: number;
  total: number;
  answer: QuizAnswer;
  flagged: boolean;
  onAnswer: (value: QuizAnswer) => void;
  onToggleFlag: () => void;
}

/** Renders a single question (MCQ / TrueFalse / ShortAnswer) — Phase 5.3. */
export function QuestionBlock({
  question,
  index,
  total,
  answer,
  flagged,
  onAnswer,
  onToggleFlag,
}: QuestionBlockProps) {
  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            Question {index + 1} of {total}
          </p>
          <h2 className="mt-2 text-lg font-semibold text-ink lg:text-xl">{question.questionText}</h2>
        </div>
        <Button
          variant={flagged ? "accent" : "outline"}
          size="sm"
          onClick={onToggleFlag}
          aria-pressed={flagged}
          className="shrink-0"
        >
          <Flag className={cn("h-4 w-4", flagged && "fill-current")} />
          {flagged ? "Flagged" : "Flag"}
        </Button>
      </div>

      <div className="mt-6">
        {question.type === "mcq" && question.options && (
          <div className="space-y-3">
            {question.options.map((option, i) => (
              <RadioCard
                key={option}
                name={question.id}
                value={option}
                checked={answer === option}
                onChange={(v) => onAnswer(v)}
                label={option}
                letter={LETTERS[i]}
              />
            ))}
          </div>
        )}

        {question.type === "truefalse" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              { label: "True", value: true },
              { label: "False", value: false },
            ].map((o) => (
              <RadioCard
                key={o.label}
                name={question.id}
                value={String(o.value)}
                checked={answer === o.value}
                onChange={() => onAnswer(o.value)}
                label={o.label}
                size="lg"
              />
            ))}
          </div>
        )}

        {question.type === "shortanswer" && (
          <TextArea
            value={typeof answer === "string" ? answer : ""}
            onChange={(e) => onAnswer(e.target.value)}
            maxLength={500}
            showCounter
            placeholder="Write your answer here…"
            helperText="Your written answer will be reviewed and graded by your instructor."
          />
        )}
      </div>
    </div>
  );
}
