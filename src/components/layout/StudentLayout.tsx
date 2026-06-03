"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GraduationCap, Menu, X, LogOut, PanelLeftClose, PanelLeft } from "lucide-react";
import { NAV_ITEMS } from "./nav-items";
import { NotificationBell } from "./NotificationBell";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { useAuth } from "@/hooks/useAuth";
import { useNotificationStore } from "@/store/notificationStore";
import { useT } from "@/i18n/I18nProvider";
import { ROUTES } from "@/constants";
import { cn } from "@/lib/utils";

function useActive() {
  const pathname = usePathname();
  return (href: string) =>
    href === ROUTES.dashboard ? pathname === href : pathname.startsWith(href);
}

function NavLinks({
  collapsed,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const isActive = useActive();
  const unreadCount = useNotificationStore((s) => s.unreadCount);
  const { t } = useT();

  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.href);
        const Icon = item.icon;
        const label = t(item.labelKey);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={cn(
              "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-brand text-white"
                : "text-white/70 hover:bg-white/10 hover:text-white",
              collapsed && "justify-center px-0"
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="flex-1">{label}</span>}
            {item.badge === "notifications" && unreadCount > 0 && (
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white",
                  collapsed && "absolute right-1 top-1"
                )}
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarInner({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { t } = useT();
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  return (
    <div className="flex h-full flex-col bg-brand-800 text-white">
      {/* Logo */}
      <div className={cn("flex h-16 items-center gap-2 px-5", collapsed && "justify-center px-0")}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <GraduationCap className="h-5 w-5" />
        </div>
        {!collapsed && <span className="text-base font-bold">Akshar Academy</span>}
      </div>

      <div className="mt-2 flex-1 overflow-y-auto scrollbar-thin py-2">
        <NavLinks collapsed={collapsed} onNavigate={onNavigate} />
      </div>

      {/* User footer */}
      <div className="border-t border-white/10 p-3">
        <div className={cn("mb-2 flex items-center gap-3 rounded-md px-2 py-2", collapsed && "justify-center px-0")}>
          <Avatar src={user?.avatar} name={user?.name || "Student"} size={36} />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-white/60">{user?.studentId}</p>
            </div>
          )}
        </div>

        {!collapsed && (
          <div className="mb-2 px-1">
            <LanguageSwitcher className="border-white/20 bg-white/10 text-white" />
          </div>
        )}

        <button
          onClick={() => setConfirmOpen(true)}
          title={collapsed ? t("nav.logout") : undefined}
          className={cn(
            "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white",
            collapsed && "justify-center px-0"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && t("nav.logout")}
        </button>

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className={cn(
              "mt-1 hidden w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/50 transition-colors hover:bg-white/10 hover:text-white lg:flex",
              collapsed && "justify-center px-0"
            )}
          >
            {collapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
            {!collapsed && t("nav.collapse")}
          </button>
        )}
      </div>

      <ConfirmModal
        open={confirmOpen}
        title={t("nav.logoutConfirmTitle")}
        message={t("nav.logoutConfirmMessage")}
        confirmLabel={t("nav.logout")}
        cancelLabel={t("common.cancel")}
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          await logout();
          router.replace(ROUTES.login);
        }}
      />
    </div>
  );
}

export function StudentLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const pathname = usePathname();
  const { t } = useT();
  const activeNav =
    NAV_ITEMS.find((i) => pathname.startsWith(i.href) && i.href !== ROUTES.dashboard);

  // Auto-collapse the sidebar when the student is inside any course reading
  // route (player, quiz, assignment) — those pages need the extra width.
  // Reopens automatically when they navigate away. The manual toggle button
  // still works mid-page if the student wants to expand it back.
  React.useEffect(() => {
    const isCourseReadingPage = /^\/courses\/[^/]+/.test(pathname);
    setCollapsed(isCourseReadingPage);
  }, [pathname]);
  const pageTitle = activeNav ? t(activeNav.labelKey) : t("nav.dashboard");

  // Close the mobile drawer on route change.
  React.useEffect(() => setDrawerOpen(false), [pathname]);

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Skip link — appears on focus for keyboard users (Phase 12.1) */}
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {t("nav.skipToContent")}
      </a>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden shrink-0 transition-all duration-200 lg:block",
          collapsed ? "w-20" : "w-60"
        )}
      >
        <SidebarInner collapsed={collapsed} onToggleCollapse={() => setCollapsed((c) => !c)} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-ink/40 lg:hidden"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-4 z-10 rounded-md p-1 text-white/70 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarInner collapsed={false} onNavigate={() => setDrawerOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className={cn("flex min-w-0 flex-1 flex-col transition-all duration-200", collapsed ? "lg:pl-20" : "lg:pl-60")}>
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-white/90 px-4 backdrop-blur lg:px-8">
          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="flex h-10 w-10 items-center justify-center rounded-md text-ink-secondary hover:bg-surface lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="flex-1 truncate text-lg font-semibold text-ink">{pageTitle}</h1>
          <NotificationBell />
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 lg:p-8 focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
