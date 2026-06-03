"use client";

import { format, formatDistanceToNowStrict, isPast } from "date-fns";
import { CalendarClock, FileUp, PenLine, Files } from "lucide-react";
import type { Assignment } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SafeHtml } from "@/components/ui/safe-html";

const TYPE_META = {
  file: { icon: FileUp, label: "File Upload" },
  richtext: { icon: PenLine, label: "Written Response" },
  both: { icon: Files, label: "File + Written" },
} as const;

export function AssignmentHeader({ assignment }: { assignment: Assignment }) {
  const meta = TYPE_META[assignment.submissionType];
  const overdue = assignment.deadline ? isPast(new Date(assignment.deadline)) : false;
  const submitted = !!assignment.submission;

  return (
    <Card>
      <CardContent className="space-y-5 p-6 lg:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">Assignment</Badge>
          <Badge variant="neutral">
            <meta.icon className="h-3 w-3" /> {meta.label}
          </Badge>
          {assignment.deadline && (
            <Badge variant={overdue && !submitted ? "error" : "warning"}>
              <CalendarClock className="h-3 w-3" />
              Due {format(new Date(assignment.deadline), "PP")}
              {!submitted && (
                <> · {overdue ? "overdue" : `in ${formatDistanceToNowStrict(new Date(assignment.deadline))}`}</>
              )}
            </Badge>
          )}
        </div>

        <h2 className="text-2xl font-bold text-ink">{assignment.title}</h2>

        <SafeHtml
          html={assignment.instructions}
          className="prose prose-sm max-w-none text-ink [&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-semibold"
        />
      </CardContent>
    </Card>
  );
}
