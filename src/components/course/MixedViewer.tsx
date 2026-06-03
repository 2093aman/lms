"use client";

import * as React from "react";
import Image from "next/image";
import { Film, FileText, ImageIcon, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SafeHtml } from "@/components/ui/safe-html";
import type { MixedItem } from "@/types";

interface MixedViewerProps {
  items: MixedItem[];
  completed?: boolean;
  onMarkComplete?: () => void;
  completing?: boolean;
}

const KIND_ICON = {
  video: Film,
  pdf: FileText,
  image: ImageIcon,
  text: Type,
};

/**
 * Mixed module: an ordered list of content items rendered vertically.
 * A single "Mark as Complete" button at the bottom is enabled only after the
 * student scrolls past all items (Phase 4.4 type: mixed).
 */
export function MixedViewer({ items, completed, onMarkComplete, completing }: MixedViewerProps) {
  const [reachedEnd, setReachedEnd] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setReachedEnd(true),
      { threshold: 1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="space-y-6">
      {items.map((item, i) => {
        const Icon = KIND_ICON[item.kind];
        return (
          <section key={item.id} className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-brand">
                <Icon className="h-4 w-4" />
              </span>
              <span className="text-ink-secondary">Part {i + 1}:</span> {item.title}
            </div>

            {item.kind === "video" && item.contentUrl && (
              <video src={item.contentUrl} controls className="w-full rounded-lg bg-black" />
            )}
            {item.kind === "image" && item.contentUrl && (
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-surface">
                <Image src={item.contentUrl} alt={item.title} fill sizes="800px" className="object-contain" />
              </div>
            )}
            {item.kind === "text" && item.body && (
              <SafeHtml
                html={item.body}
                className="prose prose-sm max-w-none rounded-lg border border-border bg-white p-4 text-ink [&_li]:my-1 [&_ul]:list-disc [&_ul]:pl-5"
              />
            )}
          </section>
        );
      })}

      <div ref={sentinelRef} className="h-px" />

      {!completed && (
        <div className="flex items-center justify-end gap-3">
          {!reachedEnd && (
            <p className="text-xs text-ink-secondary">Scroll through all parts to complete</p>
          )}
          <Button variant="accent" onClick={onMarkComplete} disabled={!reachedEnd} loading={completing}>
            Mark as Complete
          </Button>
        </div>
      )}
    </div>
  );
}
