// Route constants (Phase 0.7 / folder architecture).

export const ROUTES = {
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
  courses: "/courses",
  course: (id: string) => `/courses/${id}`,
  coursePlayer: (id: string, moduleId?: string) =>
    moduleId ? `/courses/${id}?module=${moduleId}` : `/courses/${id}`,
  quiz: (courseId: string, quizId: string) => `/courses/${courseId}/quiz/${quizId}`,
  assignment: (courseId: string, assignmentId: string) =>
    `/courses/${courseId}/assignment/${assignmentId}`,
  grades: "/grades",
  attendance: "/attendance",
  calendar: "/calendar",
  assignments: "/assignments",
  discussions: "/discussions",
  messages: "/messages",
  aiTutor: "/ai-tutor",
  performance: "/performance",
  fees: "/fees",
  certificates: "/certificates",
  transcript: "/transcript",
  documents: "/documents",
  notifications: "/notifications",
  profile: "/profile",
} as const;

