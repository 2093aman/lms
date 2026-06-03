"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { SubmissionType } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FileUploader } from "./FileUploader";

// Phase 12.3: Tiptap is heavy — load it on demand only when the assignment
// actually needs a rich text input. Keeps the initial assignment-page bundle
// lean for file-only submissions.
const RichTextEditor = dynamic(
  () => import("./RichTextEditor").then((m) => m.RichTextEditor),
  { ssr: false, loading: () => <Skeleton className="h-[230px] w-full rounded-lg" /> }
);

const MIN_TEXT = 50;

export interface SubmissionPayload {
  file: File | null;
  textHtml: string;
  textPlain: string;
}

interface SubmissionEditorProps {
  submissionType: SubmissionType;
  submitting?: boolean;
  uploadProgress?: number;
  onSubmit: (payload: SubmissionPayload) => void;
}

/**
 * Combines the file uploader and rich text editor according to the assignment's
 * submission type (Phase 6.3). The submit button is disabled until at least one
 * field is valid.
 */
export function SubmissionEditor({
  submissionType,
  submitting,
  uploadProgress,
  onSubmit,
}: SubmissionEditorProps) {
  const [file, setFile] = React.useState<File | null>(null);
  const [textHtml, setTextHtml] = React.useState("");
  const [textPlain, setTextPlain] = React.useState("");

  const wantsFile = submissionType === "file" || submissionType === "both";
  const wantsText = submissionType === "richtext" || submissionType === "both";

  const textValid = textPlain.trim().length >= MIN_TEXT;
  const fileValid = !!file;
  const canSubmit = (() => {
    if (submissionType === "file") return fileValid;
    if (submissionType === "richtext") return textValid;
    // "both" — at least one valid field per Phase 6.3.
    return fileValid || textValid;
  })();

  return (
    <Card>
      <CardContent className="space-y-6 p-6 lg:p-8">
        <h3 className="text-lg font-semibold text-ink">Your submission</h3>

        {wantsFile && (
          <section className="space-y-2">
            <p className="text-sm font-medium text-ink">
              File attachment
              {submissionType === "both" && (
                <span className="ml-2 text-xs font-normal text-ink-secondary">(optional if you provide a written response)</span>
              )}
            </p>
            <FileUploader
              file={file}
              onFileChange={setFile}
              uploadProgress={uploadProgress}
              disabled={submitting}
            />
          </section>
        )}

        {wantsText && (
          <section className="space-y-2">
            <p className="text-sm font-medium text-ink">
              Written response
              {submissionType === "both" && (
                <span className="ml-2 text-xs font-normal text-ink-secondary">(optional if you upload a file)</span>
              )}
            </p>
            <RichTextEditor
              value={textHtml}
              onChange={(html, text) => {
                setTextHtml(html);
                setTextPlain(text);
              }}
              minChars={MIN_TEXT}
              disabled={submitting}
            />
          </section>
        )}

        <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-secondary">
            Once submitted, you won&apos;t be able to edit your response unless your instructor reopens it.
          </p>
          <Button
            size="lg"
            disabled={!canSubmit}
            loading={submitting}
            onClick={() =>
              onSubmit({
                file,
                textHtml: wantsText ? textHtml : "",
                textPlain: wantsText ? textPlain : "",
              })
            }
          >
            Submit assignment
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
