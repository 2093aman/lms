import Link from "next/link";
import { Compass, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-50 text-brand">
          <Compass className="h-10 w-10" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          The page you&apos;re looking for doesn&apos;t exist, was moved, or you don&apos;t have
          access to it.
        </p>
        <div className="mt-7 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
          <Link href={ROUTES.dashboard}>
            <Button size="lg">
              <ArrowLeft className="h-4 w-4" /> Back to dashboard
            </Button>
          </Link>
          <Link href={ROUTES.courses}>
            <Button size="lg" variant="ghost">
              Browse courses
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
