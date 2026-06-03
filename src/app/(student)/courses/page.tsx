"use client";

import { useMemo, useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { useCourses } from "@/hooks/useCourses";
import { CourseCard } from "@/components/course/CourseCard";
import { Tabs } from "@/components/ui/tabs";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import type { Course, CourseStatus } from "@/types";

type FilterTab = "all" | CourseStatus;
type SortKey = "recent" | "progress_desc" | "progress_asc" | "name";

const SORT_OPTIONS = [
  { value: "recent", label: "Recently Accessed" },
  { value: "progress_desc", label: "Progress (High to Low)" },
  { value: "progress_asc", label: "Progress (Low to High)" },
  { value: "name", label: "Course Name A–Z" },
];

export default function CoursesPage() {
  const { data: courses, isLoading } = useCourses();
  const [tab, setTab] = useState<FilterTab>("all");
  const [sort, setSort] = useState<SortKey>("recent");
  const [search, setSearch] = useState("");

  const tabs = useMemo(() => {
    const list = courses ?? [];
    const count = (s: CourseStatus) => list.filter((c) => c.status === s).length;
    return [
      { value: "all" as const, label: "All", count: list.length },
      { value: "in_progress" as const, label: "In Progress", count: count("in_progress") },
      { value: "completed" as const, label: "Completed", count: count("completed") },
      { value: "not_started" as const, label: "Not Started", count: count("not_started") },
    ];
  }, [courses]);

  const visible = useMemo(() => {
    let list = [...(courses ?? [])];
    if (tab !== "all") list = list.filter((c) => c.status === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) => c.title.toLowerCase().includes(q));
    }
    list.sort(sorters[sort]);
    return list;
  }, [courses, tab, search, sort]);

  if (isLoading) return <CoursesSkeleton />;

  const noneEnrolled = (courses ?? []).length === 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-ink">My Courses</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          {courses?.length ?? 0} enrolled course{(courses?.length ?? 0) === 1 ? "" : "s"}
        </p>
      </div>

      {/* Filter & sort bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses…"
              className="h-10 w-full rounded-md border border-input bg-white pl-9 pr-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand sm:w-56"
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              options={SORT_OPTIONS}
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort courses"
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        noneEnrolled ? (
          <EmptyState
            icon={BookOpen}
            title="You have not enrolled in any courses yet"
            description="Once you enrol, your courses will show up here."
          />
        ) : (
          <EmptyState
            icon={Search}
            title="No courses match your filter"
            description="Try a different filter or clear your search."
          />
        )
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
}

const sorters: Record<SortKey, (a: Course, b: Course) => number> = {
  recent: (a, b) =>
    new Date(b.lastAccessedAt ?? 0).getTime() - new Date(a.lastAccessedAt ?? 0).getTime(),
  progress_desc: (a, b) => b.progressPercent - a.progressPercent,
  progress_asc: (a, b) => a.progressPercent - b.progressPercent,
  name: (a, b) => a.title.localeCompare(b.title),
};

function CoursesSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="flex justify-between">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-10 w-52" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  );
}
