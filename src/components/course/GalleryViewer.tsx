"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clamp, cn } from "@/lib/utils";

interface GalleryViewerProps {
  images: string[];
  completed?: boolean;
  onMarkComplete?: () => void;
  completing?: boolean;
}

/** Image / slide viewer with a slider (Phase 4.4 type: image | slide). */
export function GalleryViewer({ images, completed, onMarkComplete, completing }: GalleryViewerProps) {
  const [index, setIndex] = React.useState(0);
  const single = images.length <= 1;

  const go = (next: number) => setIndex(clamp(next, 0, images.length - 1));

  return (
    <div className="space-y-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
        <Image
          key={index}
          src={images[index]}
          alt={`Slide ${index + 1}`}
          fill
          sizes="(max-width: 1024px) 100vw, 800px"
          className="object-contain animate-fade-in"
        />
        {!single && (
          <>
            <button
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => go(index + 1)}
              disabled={index === images.length - 1}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-ink shadow disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {!single && (
        <div className="flex items-center justify-center gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={cn(
                "h-2 rounded-full transition-all",
                i === index ? "w-6 bg-brand" : "w-2 bg-slate-300 hover:bg-slate-400"
              )}
            />
          ))}
        </div>
      )}

      {!completed && (
        <div className="flex justify-end">
          <Button variant="accent" onClick={onMarkComplete} loading={completing}>
            Mark as Complete
          </Button>
        </div>
      )}
    </div>
  );
}
