# Akshar Academy — Student LMS (Frontend)

Frontend-only build of the Akshar Academy student LMS, per the Frontend Development Plan v1.0.
**Backend is handled by a separate developer** — this app runs entirely on a **static mock data layer**
so every page, component, and state is fully functional and looks real today.

## Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn-style components · Zustand ·
TanStack Query · React Hook Form + Zod · Framer Motion · Recharts · react-hot-toast · date-fns · lucide-react

## Run it
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (verified clean)
```

**Demo login:** any email + a 6+ character password works.
Try `wrong@x.com` to see the inline error state.

## Mock data — how integration will work later
- No backend code exists here. Every "API call" lives in [`src/lib/api.ts`](src/lib/api.ts) and reads from
  [`src/data/mock.ts`](src/data/mock.ts) with simulated network latency (so loading/skeleton states are real).
- Each mock function has a comment with the **real REST endpoint** it stands in for (e.g. `GET /api/student/dashboard`).
- Components never import mock data directly — they call TanStack Query hooks → `api.*`. When the backend is ready,
  swap `src/lib/api.ts` for a real Axios client and delete `src/data/mock.ts`. **No component changes needed.**
- `NEXT_PUBLIC_USE_MOCKS=true` in `.env.local` marks the current mode.

## Status

### ✅ Done today (Phases 0–4)
- **Phase 0** — Project setup, folder architecture, types, mock API, Zustand stores, env vars.
- **Phase 11 (essentials)** — Design system: Button, Input, Card, Badge, Progress, Dialog, ConfirmModal,
  Tooltip, Tabs, Select, Avatar, Spinner, Skeleton, EmptyState + brand color tokens & Plus Jakarta Sans.
- **Phase 1** — Login (split branded layout, validation, show/hide password, remember me, inline 401 error,
  language switcher), Forgot Password (2-step), Zustand auth store + `/auth/me` hydration, cookie route-guard
  middleware with `?redirect=` callback, open-redirect protection.
- **Phase 2** — `StudentLayout` (collapsible sidebar, mobile drawer, notification bell with unread badge + dropdown),
  Dashboard (4 stat cards, Continue Learning, Recharts study-time bar + completion donut, activity feed).
- **Phase 3** — My Courses (filter tabs, sort, client-side search, responsive grid, empty states, hover-lift cards).
- **Phase 4** — Course Player: 3-panel layout, module sidebar with lock/complete/active states + tooltips,
  custom video player (play/seek/volume/speed/PiP/fullscreen + 10s progress auto-save + end-of-video complete),
  PDF viewer (paged, zoom, download, complete-on-last-page), image/slide gallery, mixed-media viewer,
  Mark-as-Complete flow (unlocks next module, auto-advance, top progress bar), course-completion celebration modal.

Placeholder pages exist for Grades, Certificates, Transcript, Notifications, Profile so the sidebar is fully navigable.

### 🔜 Tomorrow (Phases 5–12)
- Phase 5 — Quiz interface (start screen, MCQ/TrueFalse/ShortAnswer, navigator, review & submit, results)
- Phase 6 — Assignment submission (file dropzone + Tiptap rich text, post-submission view)
- Phase 7 — Grades & feedback viewer
- Phase 8 — Certificates & transcript (download/share, confetti)
- Phase 9 — Notifications page (filters, mark-as-read, pagination)
- Phase 10 — Profile & account settings
- Phase 11 — Remaining components (TextArea, Checkbox, RadioCard, Accordion, Breadcrumb)
- Phase 12 — Accessibility (WCAG/AODA), bilingual EN/FR (next-i18next), performance, security (DOMPurify, CSP)

## Folder map
```
src/
  app/(auth)/{login,forgot-password}/   Auth pages
  app/(student)/                        Authenticated area + layout/guard
    dashboard/ courses/ courses/[courseId]/ grades/ certificates/ transcript/ notifications/ profile/
  components/{ui,layout,dashboard,course,auth}/
  hooks/ store/ lib/ data/ types/ constants/ styles/
  middleware.ts                         Route protection
```
