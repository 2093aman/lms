"use client";

import Link from "next/link";
import { BookOpen, CheckCircle2, Clock, ArrowRight, Activity } from "lucide-react";
import { useDashboard } from "@/hooks/useCourses";
import { useAuth } from "@/hooks/useAuth";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { StudyTimeChart, CompletionChart } from "@/components/dashboard/DashboardCharts";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { DashboardCourseAlerts } from "@/components/dashboard/DashboardCourseAlerts";
import { CourseCard } from "@/components/course/CourseCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useT } from "@/i18n/I18nProvider";
import { formatDuration } from "@/lib/utils";
import { ROUTES } from "@/constants";

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useT();
  const { data, isLoading } = useDashboard();

  if (isLoading || !data) return <DashboardSkeleton />;

  const { stats } = data;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-bold text-ink">
          {t("dashboard.greeting", { name: user?.name.split(" ")[0] ?? "" })}
        </h2>
        <p className="mt-1 text-sm text-ink-secondary">{t("dashboard.subtitle")}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatsCard icon={BookOpen} label={t("dashboard.coursesEnrolled")} value={String(stats.totalCourses)} accent="brand" />
        <StatsCard
          icon={CheckCircle2}
          label={t("dashboard.modulesCompleted")}
          value={`${stats.modulesCompleted}`}
          sublabel={t("dashboard.ofTotal", { n: stats.totalModules })}
          trend={{ direction: "up", value: "12%" }}
          accent="success"
        />
        <StatsCard icon={Clock} label={t("dashboard.totalStudyTime")} value={formatDuration(stats.studyTimeSeconds)} accent="accent" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <StudyTimeChart data={data.studyTimeWeek} />
        <CompletionChart data={data.completion} />
      </div>

      {/* Course alerts — pending quizzes, assignments, time remaining */}
      {data.continueLearning.length > 0 && (
        <DashboardCourseAlerts courses={data.continueLearning} />
      )}

      {/* Continue learning */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-ink">{t("dashboard.continueLearning")}</h3>
          <Link href={ROUTES.courses} className="flex items-center gap-1 text-sm font-medium text-brand hover:underline">
            {t("common.viewAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {data.continueLearning.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title={t("dashboard.noCoursesInProgress")}
            description={t("dashboard.noCoursesDescription")}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.continueLearning.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      {/* Activity */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4 text-brand" /> {t("dashboard.recentActivity")}
          </CardTitle>
          <Link href="#" className="text-sm font-medium text-brand hover:underline">
            {t("dashboard.viewAllActivity")}
          </Link>
        </CardHeader>
        <CardContent>
          <ActivityFeed events={data.recentActivity} />
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
