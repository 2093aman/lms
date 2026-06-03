// Shared logic that turns a CourseDetail into a list of actionable "alerts"
// (time remaining, pending quizzes / assignments, next-up module). Reused by
// the course player's right rail and the dashboard's alerts card so both
// surfaces always tell the same story.

import {
  CheckCircle2,
  Clock,
  HelpCircle,
  PenLine,
  PlayCircle,
  type LucideIcon,
} from "lucide-react";
import type { CourseDetail, Module } from "@/types";
import { formatDuration } from "@/lib/utils";
import { ROUTES } from "@/constants";

export type AlertTint = "info" | "warning" | "success";

export interface CourseAlert {
  id: string;
  icon: LucideIcon;
  tint: AlertTint;
  title: string;
  description?: string;
  href?: string;
  nextModule?: Module;
}

export function buildCourseAlerts(course: CourseDetail): CourseAlert[] {
  const incomplete = course.modules.filter((m) => !m.isCompleted);
  const timeRemaining = incomplete.reduce((sum, m) => sum + m.duration, 0);
  const pendingQuizzes = course.modules.filter(
    (m) => m.type === "quiz" && !m.isCompleted && !m.isLocked
  );
  const pendingAssignments = course.modules.filter(
    (m) => m.type === "assignment" && !m.isCompleted && !m.isLocked
  );
  const nextUnlocked = incomplete.find((m) => !m.isLocked);

  const rows: CourseAlert[] = [];

  if (incomplete.length === 0) {
    rows.push({
      id: `${course.id}:complete`,
      icon: CheckCircle2,
      tint: "success",
      title: "You've completed every module",
      description: "Your certificate is ready in the Certificates section.",
      href: ROUTES.certificates,
    });
    return rows;
  }

  rows.push({
    id: `${course.id}:time`,
    icon: Clock,
    tint: "info",
    title: `${formatDuration(timeRemaining)} of content remaining`,
    description: `${incomplete.length} module${incomplete.length === 1 ? "" : "s"} left to complete`,
  });

  for (const q of pendingQuizzes) {
    rows.push({
      id: `${course.id}:q:${q.id}`,
      icon: HelpCircle,
      tint: "warning",
      title: `Quiz pending: ${q.title}`,
      description: "Open the quiz to record your attempt.",
      href: q.quizId ? ROUTES.quiz(course.id, q.quizId) : undefined,
    });
  }

  for (const a of pendingAssignments) {
    rows.push({
      id: `${course.id}:a:${a.id}`,
      icon: PenLine,
      tint: "warning",
      title: `Assignment pending: ${a.title}`,
      description: "Upload your work before the deadline.",
      href: a.assignmentId ? ROUTES.assignment(course.id, a.assignmentId) : undefined,
    });
  }

  if (
    nextUnlocked &&
    nextUnlocked.type !== "quiz" &&
    nextUnlocked.type !== "assignment"
  ) {
    rows.push({
      id: `${course.id}:next:${nextUnlocked.id}`,
      icon: PlayCircle,
      tint: "info",
      title: `Next up: ${nextUnlocked.title}`,
      description: nextUnlocked.duration
        ? `${formatDuration(nextUnlocked.duration)} · ${nextUnlocked.type}`
        : undefined,
      href: ROUTES.coursePlayer(course.id, nextUnlocked.id),
      nextModule: nextUnlocked,
    });
  }

  return rows;
}

export const ALERT_TINT_CLASS: Record<AlertTint, string> = {
  info: "bg-brand-50 text-brand",
  warning: "bg-warning/10 text-warning",
  success: "bg-success/10 text-success",
};
