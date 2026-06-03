"use client";

import {
  Lock,
  CheckCircle2,
  PlayCircle,
  FileText,
  Image as ImageIcon,
  Layers,
  HelpCircle,
  PenLine,
  Circle,
} from "lucide-react";
import type { Module, ModuleType } from "@/types";
import { Tooltip } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { formatDuration, cn } from "@/lib/utils";

const TYPE_ICON: Record<ModuleType, typeof PlayCircle> = {
  video: PlayCircle,
  pdf: FileText,
  image: ImageIcon,
  slide: Layers,
  mixed: Layers,
  quiz: HelpCircle,
  assignment: PenLine,
};

interface ModuleSidebarProps {
  modules: Module[];
  activeId: string;
  completedCount: number;
  total: number;
  progressPercent: number;
  onSelect: (module: Module) => void;
}

export function ModuleSidebar({
  modules,
  activeId,
  completedCount,
  total,
  progressPercent,
  onSelect,
}: ModuleSidebarProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border p-4">
        <p className="text-sm font-semibold text-ink">Course Content</p>
        <p className="mb-2 mt-0.5 text-xs text-ink-secondary">
          {completedCount} of {total} modules completed
        </p>
        <Progress value={progressPercent} showLabel />
      </div>

      <ul className="flex-1 overflow-y-auto scrollbar-thin p-2">
        {modules.map((m, i) => {
          const Icon = TYPE_ICON[m.type];
          const active = m.id === activeId;

          const row = (
            <button
              onClick={() => !m.isLocked && onSelect(m)}
              disabled={m.isLocked}
              data-module-id={m.id}
              className={cn(
                "flex w-full items-start gap-3 rounded-md p-3 text-left transition-colors",
                active && "bg-brand-50 ring-1 ring-brand/20",
                m.isLocked ? "cursor-not-allowed opacity-60" : "hover:bg-surface"
              )}
            >
              <span className="mt-0.5 shrink-0">
                {m.isCompleted ? (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                ) : m.isLocked ? (
                  <Lock className="h-5 w-5 text-ink-secondary" />
                ) : active ? (
                  <PlayCircle className="h-5 w-5 text-brand" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-sm font-medium", active ? "text-brand" : "text-ink")}>
                  {i + 1}. {m.title}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-secondary">
                  <Icon className="h-3.5 w-3.5" />
                  <span className="capitalize">{m.type}</span>
                  {m.duration > 0 && <span>· {formatDuration(m.duration)}</span>}
                </span>
              </span>
            </button>
          );

          return (
            <li key={m.id}>
              {m.isLocked ? (
                <Tooltip content="Complete the previous module to unlock" side="right">
                  <span className="block w-full">{row}</span>
                </Tooltip>
              ) : (
                row
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
