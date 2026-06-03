"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  Bell,
  BookOpen,
  Award,
  FileText,
  GraduationCap,
  Info,
  CheckCheck,
} from "lucide-react";
import { api } from "@/lib/api";
import type {
  Notification,
  NotificationCounts,
  NotificationFilter,
  NotificationType,
  NotificationsPage,
} from "@/types";
import { Tabs } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useNotificationStore } from "@/store/notificationStore";
import { cn } from "@/lib/utils";

const ICON: Record<NotificationType, typeof Bell> = {
  grade: GraduationCap,
  assignment: FileText,
  certificate: Award,
  system: Info,
  course: BookOpen,
};
const ICON_TINT: Record<NotificationType, string> = {
  grade: "bg-brand-50 text-brand",
  assignment: "bg-accent/15 text-accent-600",
  certificate: "bg-warning/10 text-warning",
  system: "bg-surface text-ink-secondary",
  course: "bg-success/10 text-success",
};

const PAGE_SIZE = 10;

export default function NotificationsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { markRead: markReadLocal, markAllRead: markAllReadLocal } = useNotificationStore();

  const [filter, setFilter] = React.useState<NotificationFilter>("all");

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["notifications-page", filter],
    queryFn: ({ pageParam = 1 }) =>
      api.getNotificationsPage({ page: pageParam, limit: PAGE_SIZE, filter }),
    initialPageParam: 1,
    getNextPageParam: (last: NotificationsPage) =>
      last.hasMore ? last.page + 1 : undefined,
    staleTime: 30 * 1000,
  });

  const counts: NotificationCounts | undefined = data?.pages[0]?.counts;
  const items = data?.pages.flatMap((p) => p.data) ?? [];

  const markOneMutation = useMutation({
    mutationFn: (id: string) => api.markNotificationRead(id),
    onMutate: (id) => markReadLocal(id),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-page"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.markAllNotificationsRead(),
    onMutate: () => markAllReadLocal(),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-page"] });
    },
  });

  const onRowClick = (n: Notification) => {
    if (!n.isRead) markOneMutation.mutate(n.id);
    if (n.link) router.push(n.link);
  };

  const tabs = [
    { value: "all" as const, label: "All", count: counts?.all },
    { value: "unread" as const, label: "Unread", count: counts?.unread },
    { value: "grade" as const, label: "Grades", count: counts?.grade },
    { value: "assignment" as const, label: "Assignments", count: counts?.assignment },
    { value: "system" as const, label: "System", count: counts?.system },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-ink">Notifications</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            {counts?.unread
              ? `You have ${counts.unread} unread notification${counts.unread === 1 ? "" : "s"}.`
              : "You're all caught up."}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => markAllMutation.mutate()}
          disabled={!counts?.unread || markAllMutation.isPending}
          loading={markAllMutation.isPending}
        >
          <CheckCheck className="h-4 w-4" /> Mark all as read
        </Button>
      </div>

      <Tabs tabs={tabs} value={filter} onChange={setFilter} className="flex w-full overflow-x-auto" />

      {isLoading ? (
        <NotificationsSkeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications here"
          description={
            filter === "unread"
              ? "You've read everything — nice work."
              : "Nothing matches this filter yet."
          }
        />
      ) : (
        <ul className="overflow-hidden rounded-lg border border-border bg-white">
          {items.map((n) => {
            const Icon = ICON[n.type];
            return (
              <li key={n.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => onRowClick(n)}
                  className={cn(
                    "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface",
                    !n.isRead && "bg-brand-50/40"
                  )}
                >
                  {/* Unread dot */}
                  <span
                    aria-hidden
                    className={cn(
                      "mt-2 h-2 w-2 shrink-0 rounded-full",
                      n.isRead ? "bg-transparent" : "bg-brand"
                    )}
                  />
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                      ICON_TINT[n.type]
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-sm leading-snug", n.isRead ? "text-ink" : "font-medium text-ink")}>
                      {n.message}
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-xs text-ink-secondary">
                      <span className="capitalize">{n.type}</span>
                      <span aria-hidden>·</span>
                      <span>
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => fetchNextPage()}
            loading={isFetchingNextPage}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}

function NotificationsSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full" />
      ))}
    </div>
  );
}
