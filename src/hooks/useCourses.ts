"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useCourses() {
  return useQuery({
    queryKey: ["courses"],
    queryFn: () => api.getCourses(),
    staleTime: 5 * 60 * 1000, // 5 min (Phase 12.3)
  });
}

export function useCourse(courseId: string) {
  return useQuery({
    queryKey: ["course", courseId],
    queryFn: () => api.getCourse(courseId),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: () => api.getDashboard(),
    staleTime: 5 * 60 * 1000,
  });
}
