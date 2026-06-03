"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ChevronRight,
  Info,
  PanelRightClose,
  PanelRight,
  HelpCircle,
  PenLine,
} from "lucide-react";
import { api } from "@/lib/api";
import type { CourseDetail, Module } from "@/types";
import { VideoPlayer } from "@/components/course/VideoPlayer";
import { PdfViewer } from "@/components/course/PdfViewer";
import { GalleryViewer } from "@/components/course/GalleryViewer";
import { MixedViewer } from "@/components/course/MixedViewer";
import { ModuleSidebar } from "@/components/course/ModuleSidebar";
import { CourseAlertsPanel } from "@/components/course/CourseAlertsPanel";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { CompletionCelebrationModal } from "@/components/certificates/CompletionCelebrationModal";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

export default function CoursePlayerPage() {
  return (
    <Suspense fallback={<PlayerSkeleton />}>
      <CoursePlayer />
    </Suspense>
  );
}

function CoursePlayer() {
  const { courseId } = useParams<{ courseId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: course, isLoading, isError } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => api.getCourse(courseId),
  });

  const [showInfo, setShowInfo] = React.useState(true);
  const [celebrate, setCelebrate] = React.useState(false);
  const { user } = useAuth();

  // Resolve the active module from ?module=, falling back to first incomplete.
  const moduleParam = searchParams.get("module");
  const activeModule = React.useMemo<Module | undefined>(() => {
    if (!course) return undefined;
    return (
      course.modules.find((m) => m.id === moduleParam && !m.isLocked) ??
      course.modules.find((m) => !m.isCompleted && !m.isLocked) ??
      course.modules[0]
    );
  }, [course, moduleParam]);

  const selectModule = (m: Module) => {
    // Quizzes and assignments live on dedicated pages — navigate the student
    // straight into the quiz interface instead of the content viewer (Phase 5).
    if (m.type === "quiz" && m.quizId) {
      router.push(ROUTES.quiz(courseId, m.quizId));
      return;
    }
    if (m.type === "assignment" && m.assignmentId) {
      router.push(ROUTES.assignment(courseId, m.assignmentId));
      return;
    }
    router.replace(`${ROUTES.course(courseId)}?module=${m.id}`, { scroll: false });
  };

  const completeMutation = useMutation({
    meta: { skipGlobalError: true },
    mutationFn: (moduleId: string) => api.completeModule(courseId, moduleId),
    onSuccess: (updated, moduleId) => {
      queryClient.setQueryData(["course", courseId], updated);
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      toast.success("Module completed!");

      // Advance to the next unlocked, incomplete module (Phase 4.5).
      const idx = updated.modules.findIndex((m) => m.id === moduleId);
      const next = updated.modules.slice(idx + 1).find((m) => !m.isLocked);
      if (updated.progressPercent === 100) {
        setCelebrate(true);
      } else if (next) {
        setTimeout(() => {
          selectModule(next);
          document
            .querySelector(`[data-module-id="${next.id}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 400);
      }
    },
    onError: () => toast.error("Could not save your progress. Please try again."),
  });

  if (isLoading) return <PlayerSkeleton />;
  if (isError || !course || !activeModule) {
    return (
      <EmptyState
        title="Course not found"
        description="We couldn't load this course."
        action={
          <Link href={ROUTES.courses}>
            <Button variant="secondary">Back to My Courses</Button>
          </Link>
        }
      />
    );
  }

  const nextModule = (() => {
    const idx = course.modules.findIndex((m) => m.id === activeModule.id);
    return course.modules.slice(idx + 1).find((m) => !m.isLocked);
  })();

  const onComplete = () => completeMutation.mutate(activeModule.id);
  const completing = completeMutation.isPending;

  return (
    <div className="-m-4 flex min-h-[calc(100vh-4rem)] flex-col lg:-m-8 lg:flex-row">
      {/* Module sidebar (left) */}
      <aside className="shrink-0 border-b border-border bg-white lg:w-[300px] lg:border-b-0 lg:border-r">
        <details className="lg:hidden">
          <summary className="cursor-pointer list-none p-4 text-sm font-semibold text-ink">
            Course Content ({course.completedModules}/{course.totalModules})
          </summary>
          <div className="max-h-80 overflow-y-auto border-t border-border">
            <ModuleSidebar
              modules={course.modules}
              activeId={activeModule.id}
              completedCount={course.completedModules}
              total={course.totalModules}
              progressPercent={course.progressPercent}
              onSelect={selectModule}
            />
          </div>
        </details>
        <div className="hidden h-full lg:block">
          <ModuleSidebar
            modules={course.modules}
            activeId={activeModule.id}
            completedCount={course.completedModules}
            total={course.totalModules}
            progressPercent={course.progressPercent}
            onSelect={selectModule}
          />
        </div>
      </aside>

      {/* Content viewer (center) */}
      <main className="min-w-0 flex-1 overflow-y-auto">
        {/* Top progress bar (Phase 4.6) */}
        <div className="sticky top-0 z-10 border-b border-border bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="mb-2 flex items-center gap-3">
            <Breadcrumb
              className="min-w-0 flex-1"
              items={[
                { label: "My Courses", href: ROUTES.courses },
                { label: course.title },
              ]}
            />
            <button
              onClick={() => setShowInfo((s) => !s)}
              className="ml-auto hidden h-9 w-9 items-center justify-center rounded-md text-ink-secondary hover:bg-surface lg:flex"
              aria-label="Toggle course info"
            >
              {showInfo ? <PanelRightClose className="h-5 w-5" /> : <PanelRight className="h-5 w-5" />}
            </button>
          </div>
          <Progress value={course.progressPercent} showLabel />
        </div>

        <div className="p-4 lg:p-8">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-ink">{activeModule.title}</h2>
              <p className="mt-1 text-sm capitalize text-ink-secondary">{activeModule.type} lesson</p>
            </div>
            {activeModule.isCompleted && <Badge variant="success">Completed</Badge>}
          </div>

          <ContentViewer module={activeModule} courseId={courseId} onComplete={onComplete} completing={completing} />

          {/* Next up prompt */}
          {nextModule && activeModule.isCompleted && (
            <button
              onClick={() => selectModule(nextModule)}
              className="mt-6 flex w-full items-center justify-between rounded-lg border border-border bg-white p-4 text-left transition-shadow hover:shadow-md"
            >
              <div>
                <p className="text-xs font-medium text-ink-secondary">Next up</p>
                <p className="font-semibold text-ink">{nextModule.title}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-brand" />
            </button>
          )}
        </div>
      </main>

      {/* Course info (right, toggleable) */}
      {showInfo && (
        <aside className="hidden w-[280px] shrink-0 space-y-6 overflow-y-auto border-l border-border bg-white p-5 scrollbar-thin xl:block">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Info className="h-4 w-4 text-brand" /> About this course
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{course.description}</p>
            <dl className="mt-5 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-ink-secondary">Instructor</dt>
                <dd className="font-medium text-ink">{course.instructor}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-secondary">Category</dt>
                <dd className="font-medium text-ink">{course.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-secondary">Progress</dt>
                <dd className="font-medium text-ink">
                  {course.completedModules} / {course.totalModules} modules
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-border pt-5">
            <CourseAlertsPanel course={course} onJump={selectModule} />
          </div>
        </aside>
      )}

      {/* Course completion celebration (Phase 8.2) */}
      <CompletionCelebrationModal
        open={celebrate}
        onClose={() => setCelebrate(false)}
        courseId={courseId}
        courseName={course.title}
        studentName={user?.name ?? "Student"}
      />
    </div>
  );
}

/** Renders the right viewer for the module type (Phase 4.4). */
function ContentViewer({
  module,
  courseId,
  onComplete,
  completing,
}: {
  module: Module;
  courseId: string;
  onComplete: () => void;
  completing: boolean;
}) {
  switch (module.type) {
    case "video":
      return (
        <VideoPlayer
          src={module.contentUrl!}
          initialSeconds={module.watchedSeconds}
          completed={module.isCompleted}
          onProgressSave={() => {
            /* mock: POST /api/modules/[id]/progress { watchedSeconds } */
          }}
          onMarkComplete={onComplete}
          completing={completing}
        />
      );
    case "pdf":
      return (
        <PdfViewer
          pages={module.pages ?? []}
          completed={module.isCompleted}
          onMarkComplete={onComplete}
          completing={completing}
        />
      );
    case "image":
    case "slide":
      return (
        <GalleryViewer
          images={module.pages ?? []}
          completed={module.isCompleted}
          onMarkComplete={onComplete}
          completing={completing}
        />
      );
    case "mixed":
      return (
        <MixedViewer
          items={module.items ?? []}
          completed={module.isCompleted}
          onMarkComplete={onComplete}
          completing={completing}
        />
      );
    case "quiz":
      return (
        <ModuleHandoff
          icon={HelpCircle}
          title="Quiz"
          description="This module is a quiz. Open it when you're ready — your attempt will be recorded."
          href={ROUTES.quiz(courseId, module.quizId ?? "")}
          ctaLabel="Open quiz"
          available
        />
      );
    case "assignment":
      return (
        <ModuleHandoff
          icon={PenLine}
          title="Assignment"
          description="This module is an assignment. Open it to view the instructions and upload your work."
          href={ROUTES.assignment(courseId, module.assignmentId ?? "")}
          ctaLabel="Open assignment"
          available
        />
      );
    default:
      return null;
  }
}

function ModuleHandoff({
  icon: Icon,
  title,
  description,
  href,
  ctaLabel,
  available,
}: {
  icon: typeof HelpCircle;
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  available: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-secondary">{description}</p>
      {available ? (
        <Link href={href} className="mt-5">
          <Button variant="accent">{ctaLabel}</Button>
        </Link>
      ) : (
        <Button
          className="mt-5"
          variant="secondary"
          onClick={() => toast("This module type is coming tomorrow.", { icon: "🛠️" })}
        >
          {ctaLabel}
        </Button>
      )}
    </div>
  );
}

function PlayerSkeleton() {
  return (
    <div className="-m-4 flex min-h-[calc(100vh-4rem)] flex-col lg:-m-8 lg:flex-row">
      <div className="border-r border-border bg-white p-4 lg:w-[300px]">
        <Skeleton className="mb-4 h-12 w-full" />
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="mb-2 h-12 w-full" />
        ))}
      </div>
      <div className="flex-1 p-8">
        <Skeleton className="mb-4 h-6 w-64" />
        <Skeleton className="aspect-video w-full" />
      </div>
    </div>
  );
}
