import { CalendarCheck } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function AttendancePage() {
  return (
    <ComingSoon
      icon={CalendarCheck}
      title="Attendance"
      phase="Extension"
      description="Per-course attendance log, overall attendance percentage, and absence-justification submissions."
    />
  );
}
