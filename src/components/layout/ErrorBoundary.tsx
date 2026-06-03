"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** Render-prop fallback override, otherwise the default panel is used. */
  fallback?: (error: Error, reset: () => void) => React.ReactNode;
}

/**
 * Catches render-time exceptions in the React tree and shows a friendly
 * recovery screen with Reload and Home actions (Phase 11.4).
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // In production this would go to Sentry / a backend error endpoint.
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.error("ErrorBoundary caught", error, info);
    }
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
      return <DefaultFallback error={this.state.error} reset={this.reset} />;
    }
    return this.props.children;
  }
}

function DefaultFallback({ error, reset }: { error: Error; reset: () => void }) {
  const reload = () => {
    reset();
    if (typeof window !== "undefined") window.location.reload();
  };

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-danger/10 text-danger">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-ink">Something went wrong</h2>
        <p className="mt-2 text-sm text-ink-secondary">
          An unexpected error stopped this page from rendering. Try reloading — if it keeps
          happening, head back to your dashboard.
        </p>
        {process.env.NODE_ENV !== "production" && (
          <pre className="mt-4 max-h-32 overflow-auto rounded-md bg-surface px-3 py-2 text-left text-xs text-ink-secondary scrollbar-thin">
            {error.message}
          </pre>
        )}
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={reload}>
            <RefreshCw className="h-4 w-4" /> Reload page
          </Button>
          <Link href={ROUTES.dashboard}>
            <Button variant="ghost" onClick={reset}>
              <Home className="h-4 w-4" /> Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
