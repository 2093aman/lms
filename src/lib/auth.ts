// Auth helpers. The auth cookie is now HTTP-only and set by the backend, so
// JavaScript cannot read or write it. Auth state on the client comes from
// GET /auth/me; "log out" calls POST /auth/logout to clear the cookie.

/** Validate a post-login redirect target to prevent open redirects (Phase 12.4). */
export function safeRedirect(target: string | null | undefined, fallback: string): string {
  if (!target) return fallback;
  // Only allow same-origin relative paths.
  if (target.startsWith("/") && !target.startsWith("//")) return target;
  return fallback;
}
