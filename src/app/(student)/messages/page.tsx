import { MessageSquare } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function MessagesPage() {
  return (
    <ComingSoon
      icon={MessageSquare}
      title="Messages"
      phase="Extension"
      description="Direct messages with instructors and classmates, with read receipts and attachments."
    />
  );
}
