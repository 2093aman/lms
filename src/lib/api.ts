// API layer.
//
// AUTH endpoints (login, getMe, forgotPassword, logout) hit the real backend
// at NEXT_PUBLIC_API_BASE_URL via the http() wrapper, which sets
// credentials: 'include' so the HTTP-only auth cookie flows automatically.
//
// All OTHER endpoints (courses, grades, certificates, assignments, etc.) are
// still served from src/data/mock.ts until the backend exposes them. Each
// mock function is annotated with the REST path it will hit at integration
// time — components call the api.* methods through TanStack Query hooks, so
// flipping any endpoint from mock to real is a drop-in change.

import {
  getCourseDetail,
  mockAssignments,
  mockCertificates,
  mockCourses,
  mockDashboard,
  mockGrades,
  mockNotifications,
  mockQuizHistory,
  mockQuizzes,
  mockTranscript,
  mockUser,
} from "@/data/mock";
import { http } from "./http";
import { ApiError } from "./api-error";
import type {
  Assignment,
  BackendUser,
  Certificate,
  Course,
  CourseDetail,
  DashboardData,
  Grades,
  Notification,
  NotificationCounts,
  NotificationFilter,
  NotificationsPage,
  Quiz,
  QuizAnswer,
  QuizAttempt,
  QuizPerQuestionResult,
  QuizSubmitResult,
  Transcript,
  User,
} from "@/types";

/** Simulate network latency so loading/skeleton states are exercised. */
function delay<T>(data: T, ms = 600): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredCloneSafe(data)), ms));
}

function structuredCloneSafe<T>(data: T): T {
  if (typeof structuredClone === "function") return structuredClone(data);
  return JSON.parse(JSON.stringify(data));
}

/** Standard envelope shape returned by the auth endpoints. */
interface AuthEnvelope {
  success: boolean;
  user: BackendUser;
  message?: string;
}

/** Map the backend's user shape onto the richer frontend User. */
function toFrontendUser(bu: BackendUser): User {
  return {
    ...bu,
    name: `${bu.firstName ?? ""} ${bu.lastName ?? ""}`.trim() || bu.email,
  };
}

export const api = {
  // ─── REAL backend endpoints ──────────────────────────────────────────────

  // POST /auth/login
  async login(email: string, password: string): Promise<User> {
    const res = await http<AuthEnvelope>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    return toFrontendUser(res.user);
  },

  // POST /auth/register — backend auto-logs-in (sets cookie) and returns the user.
  async register(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<User> {
    const res = await http<AuthEnvelope>("/auth/register", {
      method: "POST",
      body: input,
    });
    return toFrontendUser(res.user);
  },

  // POST /auth/reset-password — consumes the token emailed by /forgot-password.
  async resetPassword(input: {
    token: string;
    newPassword: string;
  }): Promise<{ message: string }> {
    const res = await http<{ success: boolean; message: string }>(
      "/auth/reset-password",
      { method: "POST", body: input }
    );
    return { message: res.message };
  },

  // GET /auth/me
  async getMe(): Promise<User> {
    const res = await http<AuthEnvelope>("/auth/me");
    return toFrontendUser(res.user);
  },

  // POST /auth/forgot-password
  async forgotPassword(email: string): Promise<{ message: string }> {
    const res = await http<{ success: boolean; message: string }>(
      "/auth/forgot-password",
      { method: "POST", body: { email } }
    );
    return { message: res.message };
  },

  // POST /auth/logout — clears the HTTP-only cookie server-side.
  async logout(): Promise<void> {
    try {
      await http<{ success: boolean }>("/auth/logout", { method: "POST" });
    } catch {
      // Even if the request fails, fall through — the client will clear its
      // local auth state regardless so the user can't get stuck logged in.
    }
  },

  // ─── MOCK endpoints (still served by src/data/mock.ts) ───────────────────

  // GET /api/student/profile
  async getProfile(): Promise<User> {
    return delay(mockUser, 300);
  },

  // PATCH /api/student/profile  (name and/or avatar)
  async updateProfile(patch: { name?: string; avatar?: string }): Promise<User> {
    if (patch.name !== undefined) mockUser.name = patch.name;
    if (patch.avatar !== undefined) mockUser.avatar = patch.avatar;
    return delay(mockUser, 700);
  },

  // POST /api/auth/change-password
  async changePassword(input: {
    currentPassword: string;
    newPassword: string;
  }): Promise<{ ok: true }> {
    await delay(null, 700);
    // Demo: any 6+ char current password works except the reserved value
    // "wrongpass" which forces the 401 inline-error state.
    if (input.currentPassword === "wrongpass" || input.currentPassword.length < 6) {
      throw new ApiError(401, "Current password is incorrect");
    }
    return { ok: true };
  },

  // GET /api/student/dashboard
  async getDashboard(): Promise<DashboardData> {
    return delay(mockDashboard);
  },

  // GET /api/student/courses
  async getCourses(): Promise<Course[]> {
    return delay(mockCourses);
  },

  // GET /api/courses/[courseId]
  async getCourse(courseId: string): Promise<CourseDetail> {
    const detail = getCourseDetail(courseId);
    if (!detail) throw new ApiError(404, "Course not found");
    return delay(detail);
  },

  // POST /api/modules/[moduleId]/complete
  async completeModule(courseId: string, moduleId: string): Promise<CourseDetail> {
    const detail = getCourseDetail(courseId);
    if (!detail) throw new ApiError(404, "Course not found");
    const idx = detail.modules.findIndex((m) => m.id === moduleId);
    if (idx === -1) throw new ApiError(404, "Module not found");
    detail.modules[idx].isCompleted = true;
    if (detail.modules[idx + 1]) detail.modules[idx + 1].isLocked = false;
    const completed = detail.modules.filter((m) => m.isCompleted).length;
    detail.completedModules = completed;
    detail.progressPercent = Math.round((completed / detail.totalModules) * 100);

    // When the course hits 100%, the backend kicks off certificate generation
    // (Puppeteer/React-PDF). Simulate the async issuance so the frontend can
    // demo the "preparing → ready" polling flow from Phase 8.2.
    if (
      detail.progressPercent === 100 &&
      !mockCertificates.some((c) => c.courseId === courseId)
    ) {
      setTimeout(() => {
        mockCertificates.unshift({
          id: `cert_${Date.now()}`,
          courseId,
          courseName: detail.title,
          issueDate: new Date().toISOString(),
          thumbnail: detail.thumbnail,
          downloadUrl: "#",
          shareUrl: `https://lms.aksharacademy.com/verify/cert_${courseId}`,
        });
      }, 4500);
    }
    return delay(detail, 500);
  },

  // GET /api/quizzes/[quizId]
  async getQuiz(quizId: string): Promise<Quiz> {
    const quiz = mockQuizzes[quizId];
    if (!quiz) throw new ApiError(404, "Quiz not found");
    // Strip correctAnswer fields before returning to the client (Phase 5.1:
    // questions are sent "without revealing correct answers").
    const sanitized: Quiz = {
      ...quiz,
      questions: quiz.questions.map(({ correctAnswer: _omit, ...q }) => q),
    };
    return delay(sanitized);
  },

  // GET /api/quizzes/[quizId]/history
  async getQuizHistory(quizId: string): Promise<QuizAttempt[]> {
    return delay(mockQuizHistory[quizId] ?? [], 400);
  },

  // POST /api/quizzes/[quizId]/submit
  async submitQuiz(
    quizId: string,
    answers: Record<string, QuizAnswer>
  ): Promise<QuizSubmitResult> {
    const quiz = mockQuizzes[quizId];
    if (!quiz) throw new ApiError(404, "Quiz not found");

    let score = 0;
    let totalAutoGraded = 0;
    const perQuestion: QuizPerQuestionResult[] = quiz.questions.map((q) => {
      const userAnswer = answers[q.id] ?? null;
      if (q.type === "shortanswer") {
        return {
          questionId: q.id,
          userAnswer,
          correct: null,
          pendingGrading: true,
        };
      }
      totalAutoGraded += 1;
      const correct = userAnswer !== null && userAnswer === q.correctAnswer;
      if (correct) score += 1;
      return {
        questionId: q.id,
        userAnswer,
        correctAnswer: q.correctAnswer,
        correct,
        pendingGrading: false,
      };
    });

    const percent = totalAutoGraded
      ? Math.round((score / totalAutoGraded) * 100)
      : 0;
    const passed = percent >= quiz.passMark;
    const attemptsUsed = quiz.attemptsUsed + 1;

    // Persist into the mock so subsequent /history calls reflect the new attempt.
    quiz.attemptsUsed = attemptsUsed;
    const history = mockQuizHistory[quizId] ?? (mockQuizHistory[quizId] = []);
    history.push({
      id: `${quizId}_a${attemptsUsed}`,
      quizId,
      attemptNumber: attemptsUsed,
      attemptedAt: new Date().toISOString(),
      score,
      totalAutoGraded,
      percent,
      passed,
    });

    return delay(
      {
        quizId,
        score,
        totalAutoGraded,
        percent,
        passed,
        passMark: quiz.passMark,
        attemptsUsed,
        attemptsAllowed: quiz.attemptsAllowed,
        perQuestion,
        submittedAt: new Date().toISOString(),
      },
      900
    );
  },

  // GET /api/assignments/[assignmentId]
  async getAssignment(assignmentId: string): Promise<Assignment> {
    const a = mockAssignments[assignmentId];
    if (!a) throw new ApiError(404, "Assignment not found");
    return delay(a);
  },

  // POST /api/assignments/[assignmentId]/submit
  // (multipart in production; mock keeps just the file metadata)
  async submitAssignment(
    assignmentId: string,
    payload: { file?: { name: string; size: number }; text?: string }
  ): Promise<Assignment> {
    const a = mockAssignments[assignmentId];
    if (!a) throw new ApiError(404, "Assignment not found");
    a.submission = {
      submittedAt: new Date().toISOString(),
      fileName: payload.file?.name,
      fileUrl: payload.file ? "#" : undefined,
      text: payload.text,
    };
    // Grade is set later by the teacher — keep it undefined to drive the
    // "Awaiting grade" state (Phase 6.4).
    a.grade = undefined;
    a.feedback = undefined;
    return delay(a, 900);
  },

  // GET /api/student/grades
  async getGrades(): Promise<Grades> {
    // Phase 7.4 / 12.4 safeguard: even though the backend should never send
    // AI/plagiarism check fields to a student client, strip them defensively
    // before any component ever sees the payload.
    const sanitized: Grades = {
      ...mockGrades,
      courses: mockGrades.courses.map((c) => ({
        ...c,
        assignmentGrades: c.assignmentGrades.map(({ aiCheck: _ai, ...rest }) => rest),
      })),
    };
    return delay(sanitized);
  },

  // GET /api/student/certificates
  async getCertificates(): Promise<Certificate[]> {
    return delay(mockCertificates);
  },

  // GET /api/student/certificates?courseId=…  (used by the celebration poll)
  async getCertificateForCourse(courseId: string): Promise<Certificate | null> {
    const cert = mockCertificates.find((c) => c.courseId === courseId) ?? null;
    return delay(cert, 250);
  },

  // GET /api/student/transcript
  async getTranscript(): Promise<Transcript> {
    return delay(mockTranscript);
  },

  // GET /api/student/transcript/download
  // Real backend returns a signed PDF URL (Puppeteer/React-PDF). The frontend
  // MUST NOT generate the PDF itself — see Phase 8.3.
  async getTranscriptDownloadUrl(): Promise<{ url: string }> {
    return delay({ url: "#mock-transcript.pdf" }, 400);
  },

  // GET /api/student/notifications  (lightweight — used by the bell)
  async getNotifications(): Promise<Notification[]> {
    return delay(mockNotifications);
  },

  // GET /api/student/notifications?page=…&limit=…&filter=…  (Phase 9.1)
  async getNotificationsPage(opts: {
    page?: number;
    limit?: number;
    filter?: NotificationFilter;
  } = {}): Promise<NotificationsPage> {
    const page = Math.max(1, opts.page ?? 1);
    const limit = opts.limit ?? 10;
    const filter = opts.filter ?? "all";

    const counts: NotificationCounts = {
      all: mockNotifications.length,
      unread: mockNotifications.filter((n) => !n.isRead).length,
      grade: mockNotifications.filter((n) => n.type === "grade").length,
      assignment: mockNotifications.filter((n) => n.type === "assignment").length,
      certificate: mockNotifications.filter((n) => n.type === "certificate").length,
      course: mockNotifications.filter((n) => n.type === "course").length,
      system: mockNotifications.filter((n) => n.type === "system").length,
    };

    const filtered = mockNotifications.filter((n) => {
      if (filter === "all") return true;
      if (filter === "unread") return !n.isRead;
      return n.type === filter;
    });
    // Newest first
    filtered.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

    const start = (page - 1) * limit;
    const data = filtered.slice(start, start + limit);

    return delay(
      {
        data,
        total: filtered.length,
        page,
        limit,
        hasMore: start + data.length < filtered.length,
        counts,
      },
      400
    );
  },

  // PATCH /api/student/notifications/[id]/read
  async markNotificationRead(id: string): Promise<{ ok: true }> {
    const n = mockNotifications.find((x) => x.id === id);
    if (n) n.isRead = true;
    return delay({ ok: true }, 200);
  },

  // PATCH /api/student/notifications/read-all
  async markAllNotificationsRead(): Promise<{ ok: true }> {
    mockNotifications.forEach((n) => (n.isRead = true));
    return delay({ ok: true }, 250);
  },
};

export { ApiError };
