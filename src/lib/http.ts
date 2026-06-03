// Thin fetch wrapper used by the real backend integration.
// Sets `credentials: 'include'` on every call so the HTTP-only auth cookie
// flows automatically, normalises the JSON body, and converts non-2xx
// responses into the existing ApiError shape so the global ApiErrorHandler
// keeps working unchanged.

import { ApiError } from "./api-error";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://localhost:3001/api";

interface RequestOpts {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

export async function http<T>(path: string, opts: RequestOpts = {}): Promise<T> {
  const { method = "GET", body, signal } = opts;
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    // Network errors, CORS preflight failures, server unreachable.
    throw new ApiError(0, err instanceof Error ? err.message : "Network error");
  }

  // No content is allowed (e.g. DELETE responses).
  const text = await res.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!res.ok) {
    const message =
      (payload && typeof payload === "object" && "message" in payload && typeof (payload as { message?: unknown }).message === "string"
        ? (payload as { message: string }).message
        : undefined) || `Request failed (${res.status})`;
    throw new ApiError(res.status, message);
  }

  return payload as T;
}
