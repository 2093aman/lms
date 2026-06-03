"use client";

import { format } from "date-fns";
import { Award, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface CertificatePreviewProps {
  studentName: string;
  courseName: string;
  issueDate: string;
  certificateId?: string;
  className?: string;
}

/**
 * Branded inline certificate preview (Phase 8.1). Used in cards, the celebration
 * modal, and the share modal. The actual downloadable PDF is generated on the
 * backend — this is purely the on-screen preview.
 */
export function CertificatePreview({
  studentName,
  courseName,
  issueDate,
  certificateId,
  className,
}: CertificatePreviewProps) {
  return (
    <div
      className={cn(
        "relative aspect-[1.5/1.8] w-full overflow-hidden rounded-lg bg-gradient-to-br from-[#f7f3e7] via-white to-[#eef3f9] shadow-lg ring-1 ring-black/5",
        className
      )}
    >
      {/* Inner border */}
      <div className="absolute inset-3 rounded-md border-2 border-accent/40 sm:inset-4" />
      <div className="absolute inset-4 rounded border border-brand/15 sm:inset-5" />

      {/* Corner ornaments */}
      {(["top-left", "top-right", "bottom-left", "bottom-right"] as const).map((c) => (
        <span
          key={c}
          aria-hidden
          className={cn(
            "absolute h-6 w-6 rounded-sm border-accent/70 sm:h-8 sm:w-8",
            c === "top-left" && "left-5 top-5 border-l-2 border-t-2 sm:left-7 sm:top-7",
            c === "top-right" && "right-5 top-5 border-r-2 border-t-2 sm:right-7 sm:top-7",
            c === "bottom-left" && "bottom-5 left-5 border-b-2 border-l-2 sm:bottom-7 sm:left-7",
            c === "bottom-right" && "bottom-5 right-5 border-b-2 border-r-2 sm:bottom-7 sm:right-7"
          )}
        />
      ))}

      {/* Content */}
      <div className="relative flex h-full flex-col items-center justify-between px-6 py-6 text-center sm:px-10 sm:pb-11 sm:pt-9">
        {/* Header */}
        <div>
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-white sm:h-12 sm:w-12">
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-brand sm:text-xs">
            Akshar Academy
          </p>
          <p className="mt-0.5 text-[8px] uppercase tracking-[0.2em] text-ink-secondary sm:text-[10px]">
            Learning Management System
          </p>
        </div>

        {/* Body */}
        <div className="flex flex-col items-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-ink-secondary sm:text-xs">
            Certificate of Completion
          </p>
          <div className="my-1 h-px w-16 bg-accent sm:my-2 sm:w-20" />
          <p className="text-[10px] text-ink-secondary sm:text-xs">This is to certify that</p>
          <p
            className="mt-0.5 font-bold text-brand sm:mt-1"
            style={{
              fontFamily: '"Plus Jakarta Sans", serif',
              fontSize: "clamp(1.1rem, 3vw, 1.8rem)",
            }}
          >
            {studentName}
          </p>
          <p className="mt-1 text-[10px] text-ink-secondary sm:text-xs">
            has successfully completed the course
          </p>
          <p className="mt-0.5 line-clamp-2 max-w-[80%] font-semibold text-ink sm:mt-1 sm:text-base">
            {courseName}
          </p>
        </div>

        {/* Footer */}
        <div className="flex w-full items-end justify-between text-[8px] text-ink-secondary sm:text-[10px]">
          <div className="text-left">
            <p className="font-semibold text-ink">{format(new Date(issueDate), "PP")}</p>
            <p>Issue date</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-accent/15 px-2 py-1 text-accent-600">
            <Award className="h-3 w-3" />
            <span className="font-semibold">Verified</span>
          </div>
          {certificateId && (
            <div className="text-right">
              <p className="truncate font-mono text-[7px] text-ink sm:text-[9px]">
                {certificateId}
              </p>
              <p>Certificate ID</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
