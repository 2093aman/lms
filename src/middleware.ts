import { NextResponse } from "next/server";

/**
 * Auth is now enforced client-side because the backend's HTTP-only cookie
 * lives on the API origin (e.g. localhost:3001) — Next.js middleware running
 * on the frontend origin (localhost:3000) cannot read it. Guarding happens in
 * src/app/(student)/layout.tsx via the auth store, which hydrates from
 * GET /auth/me. The file is kept as a pass-through so existing imports and
 * future middleware needs (rate limiting, logging, A/B routing) have a home.
 */
export function middleware() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon\\.ico).*)"],
};
