import { BarChart3 } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function PerformancePage() {
  return (
    <ComingSoon
      icon={BarChart3}
      title="Performance"
      phase="Extension"
      description="Long-term performance analytics: GPA trend, quiz averages, study time vs outcomes."
    />
  );
}
