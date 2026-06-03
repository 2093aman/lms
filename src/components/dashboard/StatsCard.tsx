import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sublabel?: string;
  trend?: { direction: "up" | "down"; value: string };
  accent?: "brand" | "accent" | "success" | "warning";
}

const ACCENTS = {
  brand: "bg-brand-50 text-brand",
  accent: "bg-accent/15 text-accent-600",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
};

export function StatsCard({ icon: Icon, label, value, sublabel, trend, accent = "brand" }: StatsCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-lg", ACCENTS[accent])}>
          <Icon className="h-5 w-5" />
        </div>
        {trend && (
          <span
            className={cn(
              "flex items-center gap-0.5 text-xs font-semibold",
              trend.direction === "up" ? "text-success" : "text-danger"
            )}
          >
            {trend.direction === "up" ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5" />
            )}
            {trend.value}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold text-ink">{value}</p>
      <p className="text-sm text-ink-secondary">{label}</p>
      {sublabel && <p className="mt-0.5 text-xs text-ink-secondary/80">{sublabel}</p>}
    </Card>
  );
}
