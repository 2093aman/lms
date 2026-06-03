"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import type { Assignment } from "@/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { AssignmentHeader } from "@/components/assignment/AssignmentHeader";
import {
  SubmissionEditor,
  type SubmissionPayload,
} from "@/components/assignment/SubmissionEditor";
import { SubmittedView } from "@/components/assignment/SubmittedView";
import { ROUTES } from "@/constants";

export default function AssignmentPage() {
  const { courseId, assignmentId } = useParams<{ courseId: string; assignmentId: string }>();
  const queryClient = useQueryClient();

  const { data: assignment, isLoading, isError } = useQuery({
    queryKey: ["assignment", assignmentId],
    queryFn: () => api.getAssignment(assignmentId),
  });

  // Simulated upload progress so the UI shows a real progress bar (Phase 6.3).
  const [uploadProgress, setUploadProgress] = React.useState<number | undefined>();

  const submitMutation = useMutation({
    meta: { skipGlobalError: true },
    mutationFn: async (payload: SubmissionPayload) => {
      // Fake an upload that ticks 0 → 100 over ~1s before the real submit call.
      if (payload.file) {
        setUploadProgress(0);
        await new Promise<void>((resolve) => {
          let p = 0;
          const id = setInterval(() => {
            p = Math.min(100, p + 12 + Math.random() * 10);
            setUploadProgress(p);
            if (p >= 100) {
              clearInterval(id);
              resolve();
            }
          }, 120);
        });
      }
      return api.submitAssignment(assignmentId, {
        file: payload.file ? { name: payload.file.name, size: payload.file.size } : undefined,
        text: payload.textHtml || undefined,
      });
    },
    onSuccess: (updated) => {
      queryClient.setQueryData(["assignment", assignmentId], updated);
      toast.success("Assignment submitted successfully");
      setUploadProgress(undefined);
    },
    onError: () => {
      toast.error("Could not submit your assignment. Please try again.");
      setUploadProgress(undefined);
    },
  });

  if (isLoading || !assignment) {
    return isError ? (
      <EmptyState
        title="Assignment not found"
        description="We couldn't load this assignment."
        action={
          <Link href={ROUTES.course(courseId)}>
            <Button variant="secondary">Back to course</Button>
          </Link>
        }
      />
    ) : (
      <AssignmentSkeleton />
    );
  }

  const submitted = !!assignment.submission;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Breadcrumb
        items={[
          { label: "My Courses", href: ROUTES.courses },
          { label: "Course", href: ROUTES.course(courseId) },
          { label: assignment.title },
        ]}
      />

      <AssignmentHeader assignment={assignment} />

      {submitted ? (
        <SubmittedView assignment={assignment} />
      ) : (
        <SubmissionEditor
          submissionType={assignment.submissionType}
          submitting={submitMutation.isPending}
          uploadProgress={uploadProgress}
          onSubmit={(payload) => submitMutation.mutate(payload)}
        />
      )}
    </div>
  );
}

function AssignmentSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-56 w-full" />
      <Skeleton className="h-72 w-full" />
    </div>
  );
}
