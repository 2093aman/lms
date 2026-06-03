import { Folder } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function DocumentsPage() {
  return (
    <ComingSoon
      icon={Folder}
      title="Documents"
      phase="Extension"
      description="Personal document storage — upload, organise, and share academic files."
    />
  );
}
