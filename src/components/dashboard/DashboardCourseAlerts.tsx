"use client";

import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { Bell, ArrowRight, BookOpen } from "lucide-react";
import type { Course, CourseDetail } from "@/types";
import { api } from "@/lib/api";
import {
  ALERT_TINT_CLASS,
  buildCourseAlerts,
} from "@/lib/course-alerts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

interface DashboardCourseAlertsProps {
  courses: Course[]; // in-progress courses from the dashboard payload
}

/**
 * Surface the most pressing items across the student's active courses on the
 * dashboard. Fetches each in-progress course detail in parallel and groups the
 * alerts under the course title.
 */
export function DashboardCourseAlerts({ courses }: DashboardCourseAlertsProps) {
  const queries = useQueries({
    queries: courses.map((c) => ({
      queryKey: ["course", c.id],
      queryFn: () => api.getCourse(c.id),
      staleTime: 5 * 60 * 1000,
    })),
  });

  if (courses.length === 0) return null;

  const isLoading = queries.some((q) => q.isLoading);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Bell className="h-4 w-4 text-brand" /> Course alerts
        </CardTitle>
        <Link
          href={ROUTES.courses}
          className="flex items-center gap-1 text-sm font-medium text-brand hover:underline"
        >
          All courses <ArrowRight className="h-4 w-4" />
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: courses.length }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : (
          <ul className="space-y-5">
            {queries.map((q, i) => {
              const detail = q.data as CourseDetail | undefined;
              if (!detail) return null;
              const rows = buildCourseAlerts(detail);
              return (
                <li key={detail.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={ROUTES.course(detail.id)}
                      className="group flex min-w-0 items-center gap-2"
                    >
                      <BookOpen className="h-3.5 w-3.5 shrink-0 text-ink-secondary" />
                      <p className="truncate text-sm font-semibold text-ink group-hover:text-brand">
                        {detail.title}
                      </p>
                    </Link>
                    <Badge variant="info" className="shrink-0">
                      {detail.progressPercent}%
                    </Badge>
                  </div>

                  <ul className="grid gap-2 sm:grid-cols-2">
                    {rows.map((row) => {
                      const Inner = (
                        <div
                          className={cn(
                            "flex h-full items-start gap-2.5 rounded-md border border-border bg-white p-2.5 transition-shadow",
                            row.href && "cursor-pointer hover:border-brand/30 hover:shadow-sm"
                          )}
                        >
                          <div
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                              ALERT_TINT_CLASS[row.tint]
                            )}
                          >
                            <row.icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-medium leading-snug text-ink">
                              {row.title}
                            </p>
                            {row.description && (
                              <p className="mt-0.5 line-clamp-1 text-xs text-ink-secondary">
                                {row.description}
                              </p>
                            )}
                          </div>
                          {row.href && (
                            <ArrowRight className="mt-1 h-3 w-3 shrink-0 text-ink-secondary" />
                          )}
                        </div>
                      );
                      return (
                        <li key={row.id} className="h-full">
                          {row.href ? <Link href={row.href}>{Inner}</Link> : Inner}
                        </li>
                      );
                    })}
                  </ul>

                  {i < queries.length - 1 && (
                    <hr className="mt-5 border-border/60" aria-hidden />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
