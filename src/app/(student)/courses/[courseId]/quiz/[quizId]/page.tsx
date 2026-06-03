"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Clock,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type { Quiz, QuizAnswer, QuizSubmitResult } from "@/types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { QuizStart } from "@/components/quiz/QuizStart";
import { QuestionBlock } from "@/components/quiz/QuestionBlock";
import { QuizNavigator } from "@/components/quiz/QuizNavigator";
import { QuizReview } from "@/components/quiz/QuizReview";
import { QuizResults } from "@/components/quiz/QuizResults";
import { ROUTES } from "@/constants";
import { cn, formatTimestamp } from "@/lib/utils";

type Stage = "start" | "in_progress" | "review" | "results";

export default function QuizPage() {
  const { courseId, quizId } = useParams<{ courseId: string; quizId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: quiz, isLoading: loadingQuiz, isError } = useQuery({
    queryKey: ["quiz", quizId],
    queryFn: () => api.getQuiz(quizId),
  });
  const { data: history } = useQuery({
    queryKey: ["quiz-history", quizId],
    queryFn: () => api.getQuizHistory(quizId),
  });

  const [stage, setStage] = React.useState<Stage>("start");
  const [current, setCurrent] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, QuizAnswer>>({});
  const [flagged, setFlagged] = React.useState<Set<string>>(new Set());
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [result, setResult] = React.useState<QuizSubmitResult | null>(null);

  // Countdown timer — starts when stage transitions into "in_progress".
  const [secondsLeft, setSecondsLeft] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (stage !== "in_progress" || !quiz?.timeLimitMinutes) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s === null ? null : Math.max(0, s - 1)));
    }, 1000);
    return () => clearInterval(id);
  }, [stage, quiz?.timeLimitMinutes]);

  const submitMutation = useMutation({
    meta: { skipGlobalError: true },
    mutationFn: () => api.submitQuiz(quizId, answers),
    onSuccess: (data) => {
      setResult(data);
      setStage("results");
      queryClient.invalidateQueries({ queryKey: ["quiz-history", quizId] });
      queryClient.invalidateQueries({ queryKey: ["quiz", quizId] });
      toast.success(data.passed ? "Quiz submitted — you passed!" : "Quiz submitted.");
    },
    onError: () => toast.error("Could not submit the quiz. Please try again."),
  });

  // Auto-submit on timer expiry.
  React.useEffect(() => {
    if (secondsLeft === 0 && stage === "in_progress") {
      toast("Time's up — submitting your quiz.", { icon: "⏱️" });
      submitMutation.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, stage]);

  if (loadingQuiz || !quiz) {
    return isError ? (
      <EmptyState
        title="Quiz not found"
        description="We couldn't load this quiz."
        action={
          <Link href={ROUTES.course(courseId)}>
            <Button variant="secondary">Back to course</Button>
          </Link>
        }
      />
    ) : (
      <QuizSkeleton />
    );
  }

  const total = quiz.questions.length;
  const question = quiz.questions[current];

  const startQuiz = () => {
    setStage("in_progress");
    setCurrent(0);
    setAnswers({});
    setFlagged(new Set());
    setResult(null);
    setSecondsLeft(quiz.timeLimitMinutes ? quiz.timeLimitMinutes * 60 : null);
  };

  const setAnswer = (value: QuizAnswer) => {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
  };

  const toggleFlag = () => {
    setFlagged((prev) => {
      const next = new Set(prev);
      if (next.has(question.id)) next.delete(question.id);
      else next.add(question.id);
      return next;
    });
  };

  const goPrev = () => setCurrent((c) => Math.max(0, c - 1));
  const goNext = () => {
    if (current === total - 1) setStage("review");
    else setCurrent((c) => c + 1);
  };
  const jumpTo = (i: number) => {
    setCurrent(i);
    setStage("in_progress");
  };

  // ---- Start screen ----------------------------------------------------------
  if (stage === "start") {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Breadcrumb
          items={[
            { label: "My Courses", href: ROUTES.courses },
            { label: "Course", href: ROUTES.course(courseId) },
            { label: quiz.title },
          ]}
        />
        <QuizStart
          quiz={quiz}
          history={history ?? []}
          courseId={courseId}
          onStart={startQuiz}
        />
      </div>
    );
  }

  // ---- Results screen --------------------------------------------------------
  if (stage === "results" && result) {
    return (
      <QuizResults
        result={result}
        questions={quiz.questions}
        courseId={courseId}
        onRetry={startQuiz}
      />
    );
  }

  // ---- In progress / Review --------------------------------------------------
  return (
    <div className="mx-auto max-w-6xl">
      {/* Top bar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setExitOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface"
          aria-label="Exit quiz"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary">Quiz</p>
          <h1 className="truncate text-base font-semibold text-ink">{quiz.title}</h1>
        </div>
        {secondsLeft !== null && (
          <CountdownPill seconds={secondsLeft} />
        )}
      </div>

      {/* Progress */}
      <div className="mb-6">
        <Progress value={((stage === "review" ? total : current + 1) / total) * 100} />
        <p className="mt-2 text-xs text-ink-secondary">
          {stage === "review" ? "Review & submit" : `Question ${current + 1} of ${total}`}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_240px]">
        {/* Main column */}
        <div>
          {stage === "review" ? (
            <QuizReview
              questions={quiz.questions}
              answers={answers}
              flagged={flagged}
              onJumpTo={jumpTo}
              onSubmit={() => setConfirmOpen(true)}
              submitting={submitMutation.isPending}
            />
          ) : (
            <div className="rounded-lg border border-border bg-white p-6 lg:p-8">
              <QuestionBlock
                question={question}
                index={current}
                total={total}
                answer={answers[question.id] ?? null}
                flagged={flagged.has(question.id)}
                onAnswer={setAnswer}
                onToggleFlag={toggleFlag}
              />
              <div className="mt-8 flex items-center justify-between border-t border-border pt-5">
                <Button variant="ghost" onClick={goPrev} disabled={current === 0}>
                  <ArrowLeft className="h-4 w-4" /> Previous
                </Button>
                <Button onClick={goNext}>
                  {current === total - 1 ? "Review & submit" : "Next"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Navigator sidebar — hidden on Review screen */}
        {stage !== "review" && (
          <aside className="hidden lg:block">
            <QuizNavigator
              questions={quiz.questions}
              answers={answers}
              flagged={flagged}
              current={current}
              onJump={jumpTo}
            />
          </aside>
        )}
      </div>

      {/* Submission confirmation */}
      <ConfirmModal
        open={confirmOpen}
        title="Submit quiz?"
        message="Are you sure you want to submit? You cannot change your answers after submission."
        confirmLabel="Submit"
        loading={submitMutation.isPending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          submitMutation.mutate();
        }}
      />

      {/* Exit warning */}
      <ConfirmModal
        open={exitOpen}
        title="Exit the quiz?"
        message="Your progress in this attempt will be lost."
        confirmLabel="Exit quiz"
        destructive
        onCancel={() => setExitOpen(false)}
        onConfirm={() => router.push(ROUTES.course(courseId))}
      />
    </div>
  );
}

function CountdownPill({ seconds }: { seconds: number }) {
  const warn = seconds <= 60;
  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold tabular-nums",
        warn ? "bg-danger/10 text-danger" : "bg-brand-50 text-brand"
      )}
    >
      <Clock className="h-4 w-4" />
      {formatTimestamp(seconds)}
    </div>
  );
}

function QuizSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}
