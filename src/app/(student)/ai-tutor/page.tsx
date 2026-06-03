import { Sparkles } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function AiTutorPage() {
  return (
    <ComingSoon
      icon={Sparkles}
      title="AI Tutor"
      phase="Extension"
      description="On-demand AI study partner — ask questions about your enrolled courses and review concepts."
    />
  );
}
