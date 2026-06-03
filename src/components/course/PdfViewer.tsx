"use client";

import * as React from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  FileText,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { clamp } from "@/lib/utils";

interface PdfViewerProps {
  pages: string[];
  completed?: boolean;
  onMarkComplete?: () => void;
  completing?: boolean;
}

/**
 * Mock PDF viewer. Renders page images with the same controls react-pdf would
 * provide (prev/next, page input, zoom, download). The "Mark as Complete" button
 * is enabled only after the student reaches the last page (Phase 4.4).
 */
export function PdfViewer({ pages, completed, onMarkComplete, completing }: PdfViewerProps) {
  const [page, setPage] = React.useState(1);
  const [zoom, setZoom] = React.useState(1);
  const [seenLast, setSeenLast] = React.useState(pages.length <= 1);
  const total = pages.length;

  const go = (next: number) => {
    const p = clamp(next, 1, total);
    setPage(p);
    if (p === total) setSeenLast(true);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-white p-2">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => go(page - 1)} disabled={page === 1} aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-1 text-sm text-ink-secondary">
            <input
              type="number"
              min={1}
              max={total}
              value={page}
              onChange={(e) => go(Number(e.target.value))}
              className="h-8 w-12 rounded border border-input text-center text-sm focus:outline-none focus:ring-2 focus:ring-brand"
              aria-label="Page number"
            />
            <span>/ {total}</span>
          </div>
          <Button variant="ghost" size="icon" onClick={() => go(page + 1)} disabled={page === total} aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setZoom((z) => clamp(z - 0.2, 0.6, 2))} aria-label="Zoom out">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center text-xs text-ink-secondary">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" onClick={() => setZoom((z) => clamp(z + 0.2, 0.6, 2))} aria-label="Zoom in">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.success("Download started (mock)")}
          >
            <Download className="h-4 w-4" /> Download
          </Button>
        </div>
      </div>

      {/* Page */}
      <div className="flex max-h-[70vh] justify-center overflow-auto rounded-lg border border-border bg-surface p-4 scrollbar-thin">
        <div
          className="relative shadow-md transition-transform"
          style={{ width: 680 * zoom, height: 880 * zoom }}
        >
          <Image
            key={page}
            src={pages[page - 1]}
            alt={`Page ${page}`}
            fill
            sizes="680px"
            className="rounded bg-white object-contain"
          />
        </div>
      </div>

      {!completed && (
        <div className="flex items-center justify-end gap-3">
          {!seenLast && (
            <p className="flex items-center gap-1.5 text-xs text-ink-secondary">
              <FileText className="h-3.5 w-3.5" /> Read to the last page to complete
            </p>
          )}
          <Button variant="accent" onClick={onMarkComplete} disabled={!seenLast} loading={completing}>
            Mark as Complete
          </Button>
        </div>
      )}
    </div>
  );
}
