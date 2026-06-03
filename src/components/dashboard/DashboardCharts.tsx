"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface StudyDatum {
  day: string;
  minutes: number;
}
interface CompletionDatum {
  name: string;
  value: number;
}

export function StudyTimeChart({ data }: { data: StudyDatum[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Study Time This Week</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} stroke="#6B7280" />
              <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="#6B7280" />
              <Tooltip
                cursor={{ fill: "#F0F4FA" }}
                formatter={(v: number) => [`${v} min`, "Study time"]}
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
              />
              <Bar dataKey="minutes" radius={[6, 6, 0, 0]} fill="#1E3A5F" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

const PIE_COLORS = ["#27AE60", "#E2E8F0"];

export function CompletionChart({ data }: { data: CompletionDatum[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const completed = data.find((d) => d.name === "Completed")?.value ?? 0;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Module Completion</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius={62}
                outerRadius={88}
                paddingAngle={2}
                startAngle={90}
                endAngle={-270}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v: number, n) => [`${v} modules`, n as string]}
                contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-ink">{pct}%</span>
            <span className="text-xs text-ink-secondary">complete</span>
          </div>
        </div>
        <div className="mt-2 flex justify-center gap-5 text-xs text-ink-secondary">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-success" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /> Remaining
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
