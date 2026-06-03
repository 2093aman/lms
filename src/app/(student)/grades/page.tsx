"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import { api } from "@/lib/api";
import type { AssignmentGrade } from "@/types";
import { GpaSummary } from "@/components/grades/GpaSummary";
import { CourseGradeRow } from "@/components/grades/CourseGradeRow";
import { FeedbackModal } from "@/components/grades/FeedbackModal";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

export default function GradesPage() {
  const { data: grades, isLoading } = useQuery({
    queryKey: ["grades"],
    queryFn: () => api.getGrades(),
    staleTime: 5 * 60 * 1000,
  });

  const [feedback, setFeedback] = React.useState<AssignmentGrade | null>(null);

  if (isLoading || !grades) return <GradesSkeleton />;

  if (grades.courses.length === 0) {
    return (
      <EmptyState
        icon={GraduationCap}
        title="No grades yet"
        description="Once your quizzes and assignments are graded, you'll see them here."
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-ink">Grades & Feedback</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Your GPA, course grades, and instructor feedback — all in one place.
        </p>
      </div>

      <GpaSummary grades={grades} />

      <div className="space-y-3">
        {grades.courses.map((course, i) => (
          <CourseGradeRow
            key={course.courseId}
            course={course}
            defaultOpen={i === 0}
            onViewFeedback={setFeedback}
          />
        ))}
      </div>

      <FeedbackModal
        open={!!feedback}
        assignment={feedback}
        onClose={() => setFeedback(null)}
      />
    </div>
  );
}

function GradesSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <Skeleton className="h-32 w-full" />
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}
