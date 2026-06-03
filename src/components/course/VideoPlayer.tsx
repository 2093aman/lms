"use client";

import * as React from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  PictureInPicture2,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTimestamp, clamp } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  src: string;
  /** Resume position in seconds (Phase 4.4 progress auto-save). */
  initialSeconds?: number;
  completed?: boolean;
  /** Called every 10s with the watched position (mock auto-save). */
  onProgressSave?: (watchedSeconds: number) => void;
  /** Called when the user explicitly marks the module complete. */
  onMarkComplete?: () => void;
  completing?: boolean;
}

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

export function VideoPlayer({
  src,
  initialSeconds = 0,
  completed,
  onProgressSave,
  onMarkComplete,
  completing,
}: VideoPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [current, setCurrent] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [speed, setSpeed] = React.useState(1);
  const [ended, setEnded] = React.useState(false);

  // Resume from saved position once metadata is known.
  const onLoaded = () => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
    if (initialSeconds > 0 && initialSeconds < (v.duration || Infinity)) {
      v.currentTime = initialSeconds;
    }
  };

  // Auto-save progress every 10s while playing (Phase 4.4).
  React.useEffect(() => {
    if (!playing || !onProgressSave) return;
    const id = setInterval(() => {
      if (videoRef.current) onProgressSave(Math.floor(videoRef.current.currentTime));
    }, 10_000);
    return () => clearInterval(id);
  }, [playing, onProgressSave]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setEnded(false);
    } else {
      v.pause();
    }
  };

  const seek = (value: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = clamp(value, 0, duration);
    setCurrent(v.currentTime);
  };

  const changeSpeed = (s: number) => {
    setSpeed(s);
    if (videoRef.current) videoRef.current.playbackRate = s;
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const togglePip = async () => {
    const v = videoRef.current;
    if (!v) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture?.();
    } catch {
      /* PiP not supported — ignore */
    }
  };

  // Keyboard shortcuts: Space play/pause, ←/→ seek 5s, ↑/↓ volume, M mute,
  // F fullscreen (Phase 12.1). Only fires when the player has focus.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v) return;
    switch (e.key) {
      case " ":
      case "k":
        e.preventDefault();
        togglePlay();
        break;
      case "ArrowLeft":
        e.preventDefault();
        seek(v.currentTime - 5);
        break;
      case "ArrowRight":
        e.preventDefault();
        seek(v.currentTime + 5);
        break;
      case "ArrowUp":
        e.preventDefault();
        v.volume = Math.min(1, v.volume + 0.1);
        if (v.muted) {
          v.muted = false;
          setMuted(false);
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        v.volume = Math.max(0, v.volume - 0.1);
        break;
      case "m":
        e.preventDefault();
        toggleMute();
        break;
      case "f":
        e.preventDefault();
        toggleFullscreen();
        break;
    }
  };

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        onKeyDown={onKeyDown}
        tabIndex={0}
        role="region"
        aria-label="Video player. Use Space to play or pause, arrow keys to seek and adjust volume, M to mute, F for fullscreen."
        className="group relative aspect-video w-full overflow-hidden rounded-lg bg-black focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
      >
        <video
          ref={videoRef}
          src={src}
          className="h-full w-full"
          onClick={togglePlay}
          onLoadedMetadata={onLoaded}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setEnded(true);
          }}
          playsInline
        />

        {/* Center play button when paused */}
        {!playing && !ended && (
          <button
            onClick={togglePlay}
            aria-label="Play"
            className="absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-brand shadow-lg">
              <Play className="ml-1 h-7 w-7" />
            </span>
          </button>
        )}

        {/* End-of-video "Mark as Complete" overlay (Phase 4.4) */}
        {ended && !completed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70 text-white">
            <p className="text-lg font-semibold">You&apos;ve reached the end of this video</p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => seek(0)}>
                <RotateCcw className="h-4 w-4" /> Rewatch
              </Button>
              <Button variant="accent" onClick={onMarkComplete} loading={completing}>
                Mark as Complete
              </Button>
            </div>
          </div>
        )}

        {/* Controls bar */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={current}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/30 accent-accent"
          />
          <div className="mt-2 flex items-center gap-3 text-white">
            <button onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </button>
            <button onClick={toggleMute} aria-label={muted ? "Unmute" : "Mute"}>
              {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <span className="text-xs tabular-nums">
              {formatTimestamp(current)} / {formatTimestamp(duration)}
            </span>
            <div className="ml-auto flex items-center gap-3">
              <select
                value={speed}
                onChange={(e) => changeSpeed(Number(e.target.value))}
                aria-label="Playback speed"
                className="rounded bg-white/15 px-1.5 py-0.5 text-xs text-white focus:outline-none"
              >
                {SPEEDS.map((s) => (
                  <option key={s} value={s} className="text-ink">
                    {s}x
                  </option>
                ))}
              </select>
              <button onClick={togglePip} aria-label="Picture in picture">
                <PictureInPicture2 className="h-5 w-5" />
              </button>
              <button onClick={toggleFullscreen} aria-label="Fullscreen">
                <Maximize className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inline mark-complete (also available without reaching the end) */}
      {!completed && (
        <div className="flex justify-end">
          <Button
            variant={ended ? "accent" : "primary"}
            onClick={onMarkComplete}
            loading={completing}
          >
            Mark as Complete
          </Button>
        </div>
      )}
    </div>
  );
}
