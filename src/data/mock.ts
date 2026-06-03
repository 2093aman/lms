// Static mock data for the entire student LMS frontend.
// This is the single source of truth the mock API reads from.
// When the backend is ready, the mock API (lib/api.ts) is swapped for real
// HTTP calls and this file can be deleted — components never import it directly.

import type {
  Assignment,
  Certificate,
  Course,
  CourseDetail,
  DashboardData,
  Grades,
  Module,
  Notification,
  Quiz,
  QuizAttempt,
  Transcript,
  User,
} from "@/types";

const SAMPLE_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4";
const SAMPLE_VIDEO_2 =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";

const img = (id: number, w = 800, h = 450) =>
  `https://picsum.photos/id/${id}/${w}/${h}`;

export const mockUser: User = {
  id: "u_1001",
  email: "aarav.sharma@student.aksharacademy.com",
  firstName: "Aarav",
  lastName: "Sharma",
  role: "student",
  isActive: true,
  name: "Aarav Sharma",
  studentId: "AKS-2026-0481",
  avatar: "https://i.pravatar.cc/150?img=12",
  enrolledCourses: 5,
  createdAt: "2025-09-01T09:00:00Z",
};

// ---------------------------------------------------------------------------
// Modules per course
// ---------------------------------------------------------------------------

function videoModule(
  courseId: string,
  n: number,
  title: string,
  opts: Partial<Module> = {}
): Module {
  return {
    id: `${courseId}_m${n}`,
    courseId,
    title,
    type: "video",
    contentUrl: n % 2 === 0 ? SAMPLE_VIDEO_2 : SAMPLE_VIDEO,
    isLocked: false,
    isCompleted: false,
    duration: 480 + n * 37,
    ...opts,
  };
}

const course1Modules: Module[] = [
  videoModule("c1", 1, "Welcome & Course Overview", { isCompleted: true, duration: 320 }),
  videoModule("c1", 2, "Setting Up Your Environment", { isCompleted: true, duration: 645 }),
  {
    id: "c1_m3",
    courseId: "c1",
    title: "Core Concepts (Reading)",
    type: "pdf",
    contentUrl: "#",
    pages: [img(180, 850, 1100), img(181, 850, 1100), img(182, 850, 1100), img(183, 850, 1100)],
    isLocked: false,
    isCompleted: true,
    duration: 600,
  },
  videoModule("c1", 4, "Deep Dive: Components", { isCompleted: false, duration: 920 }),
  {
    id: "c1_m5",
    courseId: "c1",
    title: "Diagrams & Slides",
    type: "slide",
    pages: [img(20, 1280, 720), img(21, 1280, 720), img(24, 1280, 720), img(28, 1280, 720)],
    isLocked: false,
    isCompleted: false,
    duration: 300,
  },
  {
    id: "c1_m6",
    courseId: "c1",
    title: "Knowledge Check Quiz",
    type: "quiz",
    quizId: "q1",
    isLocked: false,
    isCompleted: false,
    duration: 600,
  },
  {
    id: "c1_m7",
    courseId: "c1",
    title: "Mixed Lesson: Putting It Together",
    type: "mixed",
    isLocked: true,
    isCompleted: false,
    duration: 1100,
    items: [
      { id: "c1_m7_i1", kind: "video", title: "Walkthrough video", contentUrl: SAMPLE_VIDEO },
      {
        id: "c1_m7_i2",
        kind: "text",
        title: "Summary notes",
        body: "<p>Review the key takeaways below before moving on. These notes consolidate everything covered in this module.</p><ul><li>Concept A drives the data flow.</li><li>Concept B governs rendering.</li><li>Always validate inputs at the boundary.</li></ul>",
      },
      {
        id: "c1_m7_i3",
        kind: "image",
        title: "Reference diagram",
        contentUrl: img(48, 1200, 700),
      },
    ],
  },
  {
    id: "c1_m8",
    courseId: "c1",
    title: "Final Project Assignment",
    type: "assignment",
    assignmentId: "a1",
    isLocked: false,
    isCompleted: false,
    duration: 0,
  },
];

const course2Modules: Module[] = [
  videoModule("c2", 1, "Introduction to Data Structures", { isCompleted: true }),
  videoModule("c2", 2, "Arrays & Linked Lists", { isCompleted: true }),
  videoModule("c2", 3, "Stacks & Queues", { isCompleted: true }),
  {
    id: "c2_m4",
    courseId: "c2",
    title: "Reference Sheet (PDF)",
    type: "pdf",
    pages: [img(160, 850, 1100), img(161, 850, 1100), img(162, 850, 1100)],
    isLocked: false,
    isCompleted: false,
    duration: 420,
  },
  videoModule("c2", 5, "Trees & Graphs", { isCompleted: false }),
  videoModule("c2", 6, "Sorting Algorithms", { isLocked: true }),
];

const course5Modules: Module[] = [
  videoModule("c5", 1, "Course Introduction", { isLocked: false }),
  videoModule("c5", 2, "Fundamentals", { isLocked: true }),
  videoModule("c5", 3, "Advanced Topics", { isLocked: true }),
];

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

export const mockCourses: Course[] = [
  {
    id: "c1",
    title: "Modern Web Development with Next.js",
    description:
      "Build production-grade web applications using Next.js, the React framework. Covers routing, data fetching, rendering strategies, and deployment.",
    thumbnail: img(0, 800, 450),
    instructor: "Dr. Meera Patel",
    category: "Web Development",
    totalModules: 8,
    completedModules: 3,
    progressPercent: 38,
    status: "in_progress",
    lastAccessedAt: "2026-05-26T14:20:00Z",
    lastModuleId: "c1_m4",
  },
  {
    id: "c2",
    title: "Data Structures & Algorithms",
    description:
      "A rigorous introduction to the data structures and algorithms that power efficient software, with hands-on problem solving.",
    thumbnail: img(1, 800, 450),
    instructor: "Prof. Rajesh Kumar",
    category: "Computer Science",
    totalModules: 6,
    completedModules: 3,
    progressPercent: 50,
    status: "in_progress",
    lastAccessedAt: "2026-05-25T10:05:00Z",
    lastModuleId: "c2_m4",
  },
  {
    id: "c3",
    title: "UI/UX Design Foundations",
    description:
      "Learn the principles of user-centred design, from research and wireframing to high-fidelity prototypes and usability testing.",
    thumbnail: img(20, 800, 450),
    instructor: "Sara Lefebvre",
    category: "Design",
    totalModules: 7,
    completedModules: 7,
    progressPercent: 100,
    status: "completed",
    lastAccessedAt: "2026-05-10T16:40:00Z",
  },
  {
    id: "c4",
    title: "Introduction to Machine Learning",
    description:
      "Understand the core ideas behind machine learning: regression, classification, model evaluation, and ethical considerations.",
    thumbnail: img(2, 800, 450),
    instructor: "Dr. Aisha Bello",
    category: "Data Science",
    totalModules: 9,
    completedModules: 9,
    progressPercent: 100,
    status: "completed",
    lastAccessedAt: "2026-04-28T11:15:00Z",
  },
  {
    id: "c5",
    title: "Cloud Computing Essentials",
    description:
      "Get hands-on with cloud platforms: compute, storage, networking, and the fundamentals of scalable, resilient architecture.",
    thumbnail: img(3, 800, 450),
    instructor: "Liam O'Connor",
    category: "Cloud & DevOps",
    totalModules: 3,
    completedModules: 0,
    progressPercent: 0,
    status: "not_started",
  },
];

const modulesByCourse: Record<string, Module[]> = {
  c1: course1Modules,
  c2: course2Modules,
  c5: course5Modules,
};

export function getCourseDetail(courseId: string): CourseDetail | undefined {
  const course = mockCourses.find((c) => c.id === courseId);
  if (!course) return undefined;
  const modules =
    modulesByCourse[courseId] ??
    Array.from({ length: course.totalModules }, (_, i) =>
      videoModule(courseId, i + 1, `Module ${i + 1}`, {
        isCompleted: i < course.completedModules,
        isLocked: i > course.completedModules,
      })
    );
  return { ...course, modules };
}

// ---------------------------------------------------------------------------
// Quiz (Phase 5 — used by course player's quiz module link)
// ---------------------------------------------------------------------------

export const mockQuizzes: Record<string, Quiz> = {
  q1: {
    id: "q1",
    moduleId: "c1_m6",
    title: "Knowledge Check: Core Concepts",
    description:
      "A short quiz to confirm you've understood the core concepts from this section. Answer each question, flag any you want to come back to, then review before submitting.",
    passMark: 70,
    attemptsAllowed: 3,
    attemptsUsed: 1,
    timeLimitMinutes: 15,
    questions: [
      {
        id: "q1_1",
        quizId: "q1",
        type: "mcq",
        questionText: "Which rendering strategy fetches data at request time on the server?",
        options: [
          "Static Generation (SSG)",
          "Server-Side Rendering (SSR)",
          "Client-Side Rendering",
          "Incremental Static Regeneration",
        ],
        correctAnswer: "Server-Side Rendering (SSR)",
      },
      {
        id: "q1_2",
        quizId: "q1",
        type: "truefalse",
        questionText: "The Next.js App Router uses a file-system based router.",
        correctAnswer: true,
      },
      {
        id: "q1_3",
        quizId: "q1",
        type: "mcq",
        questionText: "Which directory inside the App Router groups routes without affecting the URL path?",
        options: [
          "Folders wrapped in (parentheses)",
          "Folders prefixed with an _underscore",
          "Folders prefixed with @",
          "Folders inside /api",
        ],
        correctAnswer: "Folders wrapped in (parentheses)",
      },
      {
        id: "q1_4",
        quizId: "q1",
        type: "truefalse",
        questionText: "Client components in the App Router must be marked with the \"use server\" directive.",
        correctAnswer: false,
      },
      {
        id: "q1_5",
        quizId: "q1",
        type: "shortanswer",
        questionText:
          "Name the hook used to read the current pathname in the App Router. Briefly explain when you would reach for it instead of useRouter.",
      },
    ],
  },
};

export const mockQuizHistory: Record<string, QuizAttempt[]> = {
  q1: [
    {
      id: "q1_a1",
      quizId: "q1",
      attemptNumber: 1,
      attemptedAt: "2026-05-20T11:24:00Z",
      score: 2,
      totalAutoGraded: 4,
      percent: 50,
      passed: false,
    },
  ],
};

// ---------------------------------------------------------------------------
// Assignment (Phase 6)
// ---------------------------------------------------------------------------

export const mockAssignments: Record<string, Assignment> = {
  a1: {
    id: "a1",
    moduleId: "c1_m8",
    title: "Final Project: Build a Dashboard",
    instructions:
      "<p>Build a small dashboard that consumes a public API and renders the data in at least <strong>two</strong> different visualisations.</p><p>Your submission should include:</p><ul><li>Your full project as a <strong>ZIP</strong> file (or a link if too large)</li><li>A short <em>written reflection</em> (minimum 50 characters) describing the trade-offs you made and what you'd do differently next time</li></ul><p>Use any framework you like — React, Vue, or vanilla JavaScript. Be ready to walk us through your repo.</p>",
    submissionType: "both",
    deadline: "2026-06-15T23:59:00Z",
    maxGrade: 100,
    allowResubmission: false,
  },
  a2: {
    id: "a2",
    moduleId: "c3_m_assign",
    title: "Wireframe Critique",
    instructions:
      "<p>Pick a popular product (mobile or web), recreate one of its core screens as a low-fidelity wireframe, and write a <strong>200-word critique</strong> identifying at least three usability issues.</p><p>Submit your wireframe as a PDF, PNG, or JPG and include the written critique inline.</p>",
    submissionType: "both",
    deadline: "2026-05-05T23:59:00Z",
    maxGrade: 100,
    allowResubmission: false,
    submission: {
      submittedAt: "2026-05-05T18:20:00Z",
      fileName: "wireframe-critique-aarav.pdf",
      fileUrl: "#",
      text: "<p>For my critique I redrew the onboarding flow of a popular fitness tracker. Three issues stood out: the sign-up screen front-loads too many fields, the privacy disclosure is buried under a tiny link, and the primary CTA competes visually with a secondary \"Skip\" button.</p><p>Fixes: split sign-up into two steps, surface the privacy summary inline, and demote \"Skip\" to a text link.</p>",
    },
    grade: 92,
    feedback:
      "<p>Excellent observations — your hierarchy critique is on point. Next time, push your low-fidelity wireframe one level higher in fidelity so the spacing tweaks read more clearly.</p>",
  },
};

// ---------------------------------------------------------------------------
// Grades (Phase 7)
// ---------------------------------------------------------------------------

export const mockGrades: Grades = {
  overallGpa: 3.7,
  gpaScale: 4.0,
  academicStanding: "Honours",
  lastUpdated: "2026-05-26T18:00:00Z",
  courses: [
    {
      courseId: "c3",
      courseName: "UI/UX Design Foundations",
      overallGrade: "A",
      quizGrades: [
        { quizId: "qx1", name: "Design Principles Quiz", dateTaken: "2026-05-02", score: 9, maxScore: 10, percent: 90, passed: true },
        { quizId: "qx1b", name: "Heuristics Mid-Module Quiz", dateTaken: "2026-04-22", score: 8, maxScore: 10, percent: 80, passed: true },
      ],
      assignmentGrades: [
        {
          assignmentId: "ax1",
          name: "Wireframe Critique",
          submittedDate: "2026-05-05",
          grade: 92,
          maxGrade: 100,
          feedback:
            "<p>Excellent attention to hierarchy and spacing. Your three-issue critique was sharp and well-organised.</p><p>One area to push next time: tighten your colour contrast on the secondary CTA — it currently fails WCAG AA at the 14pt size you used.</p>",
          gradedDate: "2026-05-07",
          // NOTE: Backend included this field. Frontend MUST strip it (Phase 7.4).
          aiCheck: { score: 8, flagged: false, report: "internal:do-not-show" },
        },
      ],
    },
    {
      courseId: "c4",
      courseName: "Introduction to Machine Learning",
      overallGrade: "A-",
      quizGrades: [
        { quizId: "qx2", name: "Regression Quiz", dateTaken: "2026-04-20", score: 8, maxScore: 10, percent: 80, passed: true },
        { quizId: "qx3", name: "Classification Quiz", dateTaken: "2026-04-25", score: 7, maxScore: 10, percent: 70, passed: true },
        { quizId: "qx4", name: "Unsupervised Learning Quiz", dateTaken: "2026-05-01", score: 6, maxScore: 10, percent: 60, passed: false },
      ],
      assignmentGrades: [
        {
          assignmentId: "ax2",
          name: "Model Evaluation Report",
          submittedDate: "2026-04-27",
          grade: 88,
          maxGrade: 100,
          feedback:
            "<p>Strong analysis — your confusion matrix interpretation was spot on. The discussion of class imbalance was particularly thoughtful.</p><p>Trim the dataset description section next time; it doesn't carry its weight.</p>",
          gradedDate: "2026-04-29",
        },
      ],
    },
    {
      courseId: "c1",
      courseName: "Modern Web Development with Next.js",
      quizGrades: [
        { quizId: "q1_a1", name: "Knowledge Check: Core Concepts (Attempt 1)", dateTaken: "2026-05-20", score: 2, maxScore: 4, percent: 50, passed: false },
      ],
      assignmentGrades: [],
    },
  ],
};

// ---------------------------------------------------------------------------
// Certificates (Phase 8)
// ---------------------------------------------------------------------------

export const mockCertificates: Certificate[] = [
  {
    id: "cert_1",
    courseId: "c3",
    courseName: "UI/UX Design Foundations",
    issueDate: "2026-05-10",
    thumbnail: img(20, 600, 400),
    downloadUrl: "#",
    shareUrl: "https://lms.aksharacademy.com/verify/cert_1",
  },
  {
    id: "cert_2",
    courseId: "c4",
    courseName: "Introduction to Machine Learning",
    issueDate: "2026-04-28",
    thumbnail: img(2, 600, 400),
    downloadUrl: "#",
    shareUrl: "https://lms.aksharacademy.com/verify/cert_2",
  },
];

// ---------------------------------------------------------------------------
// Transcript (Phase 8)
// ---------------------------------------------------------------------------

export const mockTranscript: Transcript = {
  studentId: mockUser.studentId ?? mockUser.id,
  studentName: mockUser.name,
  programName: "Diploma in Modern Software Studies",
  generatedAt: "2026-05-28T09:00:00Z",
  overallGpa: 3.7,
  gpaScale: 4.0,
  academicStanding: "Honours",
  totalCredits: 9,
  rows: [
    {
      courseId: "c3",
      courseName: "UI/UX Design Foundations",
      category: "Design",
      status: "completed",
      grade: "A",
      credits: 3,
      completedDate: "2026-05-10",
    },
    {
      courseId: "c4",
      courseName: "Introduction to Machine Learning",
      category: "Data Science",
      status: "completed",
      grade: "A-",
      credits: 3,
      completedDate: "2026-04-28",
    },
    {
      courseId: "c1",
      courseName: "Modern Web Development with Next.js",
      category: "Web Development",
      status: "in_progress",
      credits: 3,
    },
    {
      courseId: "c2",
      courseName: "Data Structures & Algorithms",
      category: "Computer Science",
      status: "in_progress",
      credits: 3,
    },
    {
      courseId: "c5",
      courseName: "Cloud Computing Essentials",
      category: "Cloud & DevOps",
      status: "not_started",
      credits: 3,
    },
  ],
};

// ---------------------------------------------------------------------------
// Notifications (Phase 9)
// ---------------------------------------------------------------------------

export const mockNotifications: Notification[] = [
  { id: "n1", type: "grade", message: "Your assignment 'Model Evaluation Report' has been graded: 88/100.", isRead: false, createdAt: "2026-05-27T08:30:00Z", link: "/grades" },
  { id: "n2", type: "assignment", message: "New assignment 'Final Project: Build a Dashboard' is now available.", isRead: false, createdAt: "2026-05-26T15:00:00Z", link: "/courses/c1" },
  { id: "n3", type: "assignment", message: "Reminder: 'Final Project: Build a Dashboard' is due in 19 days.", isRead: false, createdAt: "2026-05-26T09:00:00Z", link: "/courses/c1/assignment/a1" },
  { id: "n4", type: "certificate", message: "Congratulations! Your certificate for 'UI/UX Design Foundations' is ready.", isRead: false, createdAt: "2026-05-10T12:00:00Z", link: "/certificates" },
  { id: "n5", type: "course", message: "A new module was added to 'Data Structures & Algorithms'.", isRead: true, createdAt: "2026-05-24T09:10:00Z", link: "/courses/c2" },
  { id: "n6", type: "system", message: "Scheduled maintenance on Sunday 02:00–04:00 IST.", isRead: true, createdAt: "2026-05-22T18:00:00Z" },
  { id: "n7", type: "grade", message: "Your quiz 'Classification Quiz' scored 7/10 (70%).", isRead: true, createdAt: "2026-04-25T14:00:00Z", link: "/grades" },
  { id: "n8", type: "grade", message: "Your quiz 'Regression Quiz' scored 8/10 (80%).", isRead: true, createdAt: "2026-04-20T16:20:00Z", link: "/grades" },
  { id: "n9", type: "course", message: "Instructor Dr. Meera Patel commented on your discussion thread.", isRead: true, createdAt: "2026-04-18T13:00:00Z", link: "/courses/c1" },
  { id: "n10", type: "certificate", message: "Your certificate for 'Introduction to Machine Learning' is ready.", isRead: true, createdAt: "2026-04-28T11:00:00Z", link: "/certificates" },
  { id: "n11", type: "system", message: "We've updated our privacy policy. Please review the changes.", isRead: true, createdAt: "2026-04-15T10:00:00Z" },
  { id: "n12", type: "assignment", message: "Your 'Wireframe Critique' submission has been received.", isRead: true, createdAt: "2026-05-05T18:21:00Z", link: "/courses/c3/assignment/a2" },
  { id: "n13", type: "grade", message: "Your assignment 'Wireframe Critique' has been graded: 92/100.", isRead: true, createdAt: "2026-05-07T10:30:00Z", link: "/grades" },
  { id: "n14", type: "course", message: "Enrolment is now open for 'Cloud Computing Essentials'.", isRead: true, createdAt: "2026-04-10T08:00:00Z", link: "/courses/c5" },
  { id: "n15", type: "system", message: "Two-factor authentication is now available in account settings.", isRead: true, createdAt: "2026-04-08T09:15:00Z", link: "/profile" },
  { id: "n16", type: "course", message: "'Modern Web Development' has new supplementary readings.", isRead: true, createdAt: "2026-04-05T12:45:00Z", link: "/courses/c1" },
  { id: "n17", type: "assignment", message: "Submission window for the wireframe critique closes in 2 days.", isRead: true, createdAt: "2026-05-03T14:00:00Z", link: "/courses/c3/assignment/a2" },
  { id: "n18", type: "grade", message: "Your attempt at 'Knowledge Check: Core Concepts' scored 50% — try again to pass.", isRead: true, createdAt: "2026-05-20T11:30:00Z", link: "/grades" },
  { id: "n19", type: "system", message: "Welcome to Akshar Academy! Take the platform tour to get started.", isRead: true, createdAt: "2025-09-01T09:05:00Z" },
  { id: "n20", type: "course", message: "Course catalog updated — 3 new electives available next term.", isRead: true, createdAt: "2026-03-28T16:00:00Z" },
];

// ---------------------------------------------------------------------------
// Dashboard (Phase 2)
// ---------------------------------------------------------------------------

export const mockDashboard: DashboardData = {
  stats: {
    totalCourses: 5,
    modulesCompleted: 22,
    totalModules: 33,
    studyTimeSeconds: 52320, // 14h 32m
    gpa: 3.8,
    gpaScale: 4.0,
  },
  studyTimeWeek: [
    { day: "Mon", minutes: 65 },
    { day: "Tue", minutes: 40 },
    { day: "Wed", minutes: 90 },
    { day: "Thu", minutes: 25 },
    { day: "Fri", minutes: 75 },
    { day: "Sat", minutes: 120 },
    { day: "Sun", minutes: 50 },
  ],
  completion: [
    { name: "Completed", value: 22 },
    { name: "Remaining", value: 11 },
  ],
  recentActivity: [
    { id: "act1", type: "assignment_graded", description: "Assignment 'Model Evaluation Report' was graded", createdAt: "2026-05-27T08:30:00Z" },
    { id: "act2", type: "module_completed", description: "Completed 'Core Concepts (Reading)' in Modern Web Development", createdAt: "2026-05-26T14:20:00Z" },
    { id: "act3", type: "quiz_submitted", description: "Submitted 'Classification Quiz'", createdAt: "2026-05-25T11:00:00Z" },
    { id: "act4", type: "certificate_earned", description: "Earned certificate for 'UI/UX Design Foundations'", createdAt: "2026-05-10T12:00:00Z" },
    { id: "act5", type: "module_completed", description: "Completed 'Stacks & Queues' in Data Structures & Algorithms", createdAt: "2026-05-09T17:45:00Z" },
  ],
  continueLearning: mockCourses.filter((c) => c.status === "in_progress").slice(0, 3),
  unreadNotifications: mockNotifications.filter((n) => !n.isRead).slice(0, 5),
};
