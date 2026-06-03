import { ClipboardList } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function AssignmentsPage() {
  return (
    <ComingSoon
      icon={ClipboardList}
      title="Assignments"
      phase="Extension"
      description="Cross-course list of every assignment with status, deadline, and quick links to submit."
    />
  );
}
