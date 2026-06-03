// Shared TypeScript interfaces (Phase 0.6).
// These mirror the shapes the backend will return so swapping the mock
// data layer for real API calls requires no component changes.

export type Locale = "en" | "fr";

/** Wire shape returned by `GET /auth/me` and `POST /auth/login`. */
export interface BackendUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
}

/**
 * Frontend-facing user. Includes the backend fields plus a few convenience
 * derived fields (`name`) and optional profile data not yet exposed by the
 * auth endpoints — the profile/dashboard components fall back gracefully
 * when those are undefined.
 */
export interface User extends BackendUser {
  name: string;            // `${firstName} ${lastName}`
  studentId?: string;      // optional: backend may include this later
  avatar?: string;         // optional: defaults to initials in <Avatar/>
  enrolledCourses?: number;
  createdAt?: string;
}

export type CourseStatus = "in_progress" | "completed" | "not_started";

export interface Course {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  instructor: string;
  category: string;
  totalModules: number;
  completedModules: number;
  progressPercent: number;
  status: CourseStatus;
  lastAccessedAt?: string;
  lastModuleId?: string;
}

export type ModuleType = "video" | "pdf" | "image" | "slide" | "mixed" | "quiz" | "assignment";

export interface MixedItem {
  id: string;
  kind: "video" | "pdf" | "image" | "text";
  title: string;
  contentUrl?: string;
  body?: string;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  type: ModuleType;
  contentUrl?: string;
  isLocked: boolean;
  isCompleted: boolean;
  duration: number; // seconds
  // type-specific payloads
  pages?: string[]; // for pdf/slide/image galleries
  items?: MixedItem[]; // for mixed
  quizId?: string;
  assignmentId?: string;
  watchedSeconds?: number;
}

export interface CourseDetail extends Course {
  modules: Module[];
}

export type QuestionType = "mcq" | "truefalse" | "shortanswer";

export interface Question {
  id: string;
  quizId: string;
  type: QuestionType;
  questionText: string;
  options?: string[];
  correctAnswer?: string | boolean;
}

export interface Quiz {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  questions: Question[];
  passMark: number; // percent
  attemptsAllowed: number;
  attemptsUsed: number;
  timeLimitMinutes?: number;
  userScore?: number;
  isPassed?: boolean;
}

export type QuizAnswer = string | boolean | null;

export interface QuizAttempt {
  id: string;
  quizId: string;
  attemptNumber: number;
  attemptedAt: string;
  score: number;          // auto-graded correct count
  totalAutoGraded: number;
  percent: number;
  passed: boolean;
}

export interface QuizPerQuestionResult {
  questionId: string;
  userAnswer: QuizAnswer;
  /** Hidden for short-answer (manual grading). */
  correctAnswer?: string | boolean;
  /** null when the question awaits manual grading (short-answer). */
  correct: boolean | null;
  pendingGrading: boolean;
}

export interface QuizSubmitResult {
  quizId: string;
  score: number;
  totalAutoGraded: number;
  percent: number;
  passed: boolean;
  passMark: number;
  attemptsUsed: number;
  attemptsAllowed: number;
  perQuestion: QuizPerQuestionResult[];
  submittedAt: string;
}

export type SubmissionType = "file" | "richtext" | "both";

export interface Assignment {
  id: string;
  moduleId: string;
  title: string;
  instructions: string; // HTML
  submissionType: SubmissionType;
  deadline?: string;
  submission?: {
    submittedAt: string;
    fileName?: string;
    fileUrl?: string;
    text?: string;
  };
  feedback?: string; // HTML
  grade?: number;
  maxGrade?: number;
  allowResubmission?: boolean;
}

export interface QuizGrade {
  quizId: string;
  name: string;
  dateTaken: string;
  score: number;
  maxScore: number;
  percent: number;
  passed: boolean;
}

export interface AssignmentGrade {
  assignmentId: string;
  name: string;
  submittedDate: string;
  grade: number;
  maxGrade: number;
  feedback?: string;
  gradedDate?: string;
  /**
   * Backend may include AI/plagiarism check fields here. The frontend MUST
   * strip them before returning to the client (Phase 7.4 / 12.4 safeguard).
   * Declared here only so the strip helper can target them by type.
   */
  aiCheck?: { score: number; flagged: boolean; report?: string };
}

export interface CourseGrade {
  courseId: string;
  courseName: string;
  overallGrade?: string;
  quizGrades: QuizGrade[];
  assignmentGrades: AssignmentGrade[];
}

export interface Grades {
  overallGpa: number;
  gpaScale: number;
  academicStanding: string;
  courses: CourseGrade[];
  lastUpdated: string;
}

export interface Certificate {
  id: string;
  courseId: string;
  courseName: string;
  issueDate: string;
  thumbnail?: string;
  downloadUrl: string;
  shareUrl: string;
}

export interface TranscriptRow {
  courseId: string;
  courseName: string;
  category: string;
  status: CourseStatus;
  grade?: string;
  credits: number;
  completedDate?: string;
}

export interface Transcript {
  studentId: string;
  studentName: string;
  programName: string;
  generatedAt: string;
  overallGpa: number;
  gpaScale: number;
  academicStanding: string;
  totalCredits: number;
  rows: TranscriptRow[];
}

export type NotificationType = "grade" | "assignment" | "certificate" | "system" | "course";

export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export type NotificationFilter = "all" | "unread" | NotificationType;

export interface NotificationCounts {
  all: number;
  unread: number;
  grade: number;
  assignment: number;
  certificate: number;
  course: number;
  system: number;
}

export interface NotificationsPage {
  data: Notification[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  counts: NotificationCounts;
}

export type ActivityType =
  | "module_completed"
  | "quiz_submitted"
  | "assignment_graded"
  | "certificate_earned";

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  description: string;
  createdAt: string;
}

export interface DashboardData {
  stats: {
    totalCourses: number;
    modulesCompleted: number;
    totalModules: number;
    studyTimeSeconds: number;
    gpa: number;
    gpaScale: number;
  };
  studyTimeWeek: { day: string; minutes: number }[];
  completion: { name: string; value: number }[];
  recentActivity: ActivityEvent[];
  continueLearning: Course[];
  unreadNotifications: Notification[];
}
