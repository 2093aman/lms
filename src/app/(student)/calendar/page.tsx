import { Calendar } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function CalendarPage() {
  return (
    <ComingSoon
      icon={Calendar}
      title="Calendar"
      phase="Extension"
      description="Combined view of class sessions, assignment deadlines, quiz windows, and academy events."
    />
  );
}
