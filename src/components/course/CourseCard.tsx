"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Play, PlayCircle, Trophy } from "lucide-react";
import type { Course, CourseStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

const STATUS: Record<CourseStatus, { label: string; variant: "warning" | "success" | "neutral" }> = {
  in_progress: { label: "In Progress", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  not_started: { label: "Not Started", variant: "neutral" },
};

function CourseCardImpl({ course }: { course: Course }) {
  const status = STATUS[course.status];
  const href =
    course.status === "in_progress" && course.lastModuleId
      ? ROUTES.coursePlayer(course.id, course.lastModuleId)
      : ROUTES.course(course.id);
  const cta =
    course.status === "completed" ? "Review" : course.status === "in_progress" ? "Continue" : "Start";

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }} className="h-full">
      <Link
        href={href}
        className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-white shadow-sm transition-shadow hover:shadow-md"
      >
        <div className="relative aspect-video w-full overflow-hidden bg-surface">
          <Image
            src={course.thumbnail}
            alt={course.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
            loading="lazy"
          />
          <div className="absolute left-3 top-3">
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
          {course.status === "completed" && (
            <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-warning shadow-sm">
              <Trophy className="h-4 w-4" />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <p className="text-xs font-medium text-brand">{course.category}</p>
          <h3 className="mt-1 line-clamp-2 font-semibold text-ink">{course.title}</h3>
          <p className="mt-1 text-xs text-ink-secondary">{course.instructor}</p>

          <div className="mt-auto pt-4">
            <Progress value={course.progressPercent} showLabel />
            <div className="mt-2 flex items-center justify-between">
              <span className="flex items-center gap-1 text-xs text-ink-secondary">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {course.completedModules} of {course.totalModules} modules
              </span>
              <Button size="sm" variant={course.status === "not_started" ? "primary" : "secondary"} className="pointer-events-none">
                {course.status === "not_started" ? (
                  <PlayCircle className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {cta}
              </Button>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

// Memoised: course cards are rendered in lists; only re-render when the course
// data actually changes (Phase 12.3).
export const CourseCard = React.memo(CourseCardImpl);
