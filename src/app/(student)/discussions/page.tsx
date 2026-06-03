import { MessageCircle } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function DiscussionsPage() {
  return (
    <ComingSoon
      icon={MessageCircle}
      title="Discussions"
      phase="Extension"
      description="Per-course discussion threads, replies, and instructor announcements."
    />
  );
}
