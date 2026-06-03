"use client";

import * as React from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import { UploadCloud, FileText, X, AlertCircle } from "lucide-react";
import { formatBytes, cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

const ACCEPT = {
  "application/pdf": [".pdf"],
  "application/msword": [".doc"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "application/zip": [".zip"],
  "application/x-zip-compressed": [".zip"],
};
const MAX_SIZE = 25 * 1024 * 1024; // 25MB

interface FileUploaderProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  /** 0-100, supplied by parent while a real upload runs. */
  uploadProgress?: number;
  disabled?: boolean;
}

/** Drag-and-drop file uploader (Phase 6.3). */
export function FileUploader({
  file,
  onFileChange,
  uploadProgress,
  disabled,
}: FileUploaderProps) {
  const [rejectionError, setRejectionError] = React.useState<string | null>(null);

  const onDrop = React.useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        const reason = rejections[0].errors[0];
        if (reason.code === "file-too-large") {
          setRejectionError(`File is larger than ${formatBytes(MAX_SIZE)}.`);
        } else if (reason.code === "file-invalid-type") {
          setRejectionError("File type is not allowed.");
        } else {
          setRejectionError(reason.message);
        }
        return;
      }
      setRejectionError(null);
      if (accepted[0]) onFileChange(accepted[0]);
    },
    [onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPT,
    maxSize: MAX_SIZE,
    multiple: false,
    disabled: disabled || !!file,
  });

  if (file) {
    return (
      <div className="rounded-lg border border-border bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{file.name}</p>
            <p className="text-xs text-ink-secondary">{formatBytes(file.size)}</p>
          </div>
          {!disabled && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onFileChange(null)}
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        {typeof uploadProgress === "number" && uploadProgress < 100 && (
          <div className="mt-3">
            <Progress value={uploadProgress} showLabel />
            <p className="mt-1 text-xs text-ink-secondary">Uploading…</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div
        {...getRootProps()}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors",
          isDragReject || rejectionError
            ? "border-danger bg-danger/5"
            : isDragActive
            ? "border-brand bg-brand-50"
            : "border-border bg-white hover:border-brand/40 hover:bg-surface",
          disabled && "cursor-not-allowed opacity-60"
        )}
      >
        <input {...getInputProps()} />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand">
          <UploadCloud className="h-6 w-6" />
        </div>
        <p className="text-sm font-medium text-ink">
          {isDragActive ? "Drop your file here" : "Drag & drop a file, or click to browse"}
        </p>
        <p className="mt-1 text-xs text-ink-secondary">
          PDF, DOC/DOCX, JPG, PNG, or ZIP · up to {formatBytes(MAX_SIZE)}
        </p>
      </div>
      {rejectionError && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle className="h-3.5 w-3.5" />
          {rejectionError}
        </p>
      )}
    </div>
  );
}
