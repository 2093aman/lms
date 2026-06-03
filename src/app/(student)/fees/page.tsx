import { DollarSign } from "lucide-react";
import { ComingSoon } from "@/components/layout/ComingSoon";

export default function FeesPage() {
  return (
    <ComingSoon
      icon={DollarSign}
      title="Fees & Payments"
      phase="Extension"
      description="Tuition invoices, payment history, outstanding balance, and online payment."
    />
  );
}
