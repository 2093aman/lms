"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useNotificationStore } from "@/store/notificationStore";

/** Fetches notifications and syncs them into the global notification store. */
export function useNotifications() {
  const setNotifications = useNotificationStore((s) => s.setNotifications);
  const query = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.getNotifications(),
    staleTime: 30 * 1000, // 30s (Phase 12.3)
  });

  useEffect(() => {
    if (query.data) setNotifications(query.data);
  }, [query.data, setNotifications]);

  return query;
}
