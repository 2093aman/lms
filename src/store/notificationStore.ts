import { create } from "zustand";
import type { Notification } from "@/types";

interface NotificationState {
  unreadCount: number;
  recentNotifications: Notification[];
  setNotifications: (items: Notification[]) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  unreadCount: 0,
  recentNotifications: [],
  setNotifications: (items) =>
    set({
      recentNotifications: items,
      unreadCount: items.filter((n) => !n.isRead).length,
    }),
  markRead: (id) =>
    set((state) => {
      const recentNotifications = state.recentNotifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      return {
        recentNotifications,
        unreadCount: recentNotifications.filter((n) => !n.isRead).length,
      };
    }),
  markAllRead: () =>
    set((state) => ({
      recentNotifications: state.recentNotifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),
}));
