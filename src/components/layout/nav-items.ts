import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Award,
  FileText,
  Bell,
  User,
  CalendarCheck,
  Calendar,
  ClipboardList,
  MessageCircle,
  MessageSquare,
  Sparkles,
  BarChart3,
  DollarSign,
  Folder,
  type LucideIcon,
} from "lucide-react";
import { ROUTES } from "@/constants";

export interface NavItem {
  labelKey: string;
  href: string;
  icon: LucideIcon;
  /** When true, the sidebar shows the unread notification badge. */
  badge?: "notifications";
}

export const NAV_ITEMS: NavItem[] = [
  { labelKey: "nav.dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
  { labelKey: "nav.courses", href: ROUTES.courses, icon: BookOpen },
  { labelKey: "nav.grades", href: ROUTES.grades, icon: GraduationCap },
  { labelKey: "nav.attendance", href: ROUTES.attendance, icon: CalendarCheck },
  { labelKey: "nav.calendar", href: ROUTES.calendar, icon: Calendar },
  { labelKey: "nav.assignments", href: ROUTES.assignments, icon: ClipboardList },
  { labelKey: "nav.discussions", href: ROUTES.discussions, icon: MessageCircle },
  { labelKey: "nav.messages", href: ROUTES.messages, icon: MessageSquare },
  { labelKey: "nav.aiTutor", href: ROUTES.aiTutor, icon: Sparkles },
  { labelKey: "nav.performance", href: ROUTES.performance, icon: BarChart3 },
  { labelKey: "nav.fees", href: ROUTES.fees, icon: DollarSign },
  { labelKey: "nav.certificates", href: ROUTES.certificates, icon: Award },
  { labelKey: "nav.transcript", href: ROUTES.transcript, icon: FileText },
  { labelKey: "nav.documents", href: ROUTES.documents, icon: Folder },
  { labelKey: "nav.notifications", href: ROUTES.notifications, icon: Bell, badge: "notifications" },
  { labelKey: "nav.profile", href: ROUTES.profile, icon: User },
];
