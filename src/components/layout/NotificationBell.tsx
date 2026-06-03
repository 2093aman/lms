"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, GraduationCap, FileText, Award, Info, BookOpen } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useNotifications } from "@/hooks/useNotifications";
import { useNotificationStore } from "@/store/notificationStore";
import { api } from "@/lib/api";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";
import type { NotificationType } from "@/types";

const ICONS: Record<NotificationType, typeof Bell> = {
  grade: GraduationCap,
  assignment: FileText,
  certificate: Award,
  system: Info,
  course: BookOpen,
};

export function NotificationBell() {
  useNotifications(); // hydrate store
  const queryClient = useQueryClient();
  const { unreadCount, recentNotifications, markRead: markReadLocal, markAllRead: markAllReadLocal } =
    useNotificationStore();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  const markOneMutation = useMutation({
    mutationFn: (id: string) => api.markNotificationRead(id),
    onMutate: (id) => markReadLocal(id), // optimistic
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-page"] });
    },
  });

  const markAllMutation = useMutation({
    mutationFn: () => api.markAllNotificationsRead(),
    onMutate: () => markAllReadLocal(), // optimistic
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["notifications-page"] });
    },
  });

  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const recent = recentNotifications.slice(0, 5);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unreadCount} unread)`}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary hover:bg-surface hover:text-ink"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-lg border border-border bg-white shadow-xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-ink">Notifications</p>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllMutation.mutate()}
                className="text-xs font-medium text-brand hover:underline disabled:opacity-60"
                disabled={markAllMutation.isPending}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {recent.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-ink-secondary">
                You&apos;re all caught up.
              </p>
            ) : (
              recent.map((n) => {
                const Icon = ICONS[n.type];
                return (
                  <Link
                    key={n.id}
                    href={n.link || ROUTES.notifications}
                    onClick={() => {
                      setOpen(false);
                      if (!n.isRead) markOneMutation.mutate(n.id);
                    }}
                    className={cn(
                      "flex gap-3 border-b border-border/60 px-4 py-3 transition-colors hover:bg-surface",
                      !n.isRead && "bg-brand-50/40"
                    )}
                  >
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-sm text-ink">{n.message}</p>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {formatDistanceToNow(new Date(n.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                    {!n.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />}
                  </Link>
                );
              })
            )}
          </div>

          <Link
            href={ROUTES.notifications}
            onClick={() => setOpen(false)}
            className="block border-t border-border px-4 py-2.5 text-center text-sm font-medium text-brand hover:bg-surface"
          >
            View all
          </Link>
        </div>
      )}
    </div>
  );
}
