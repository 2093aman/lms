"use client";

import { format } from "date-fns";
import { Download, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import type { Certificate } from "@/types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CertificatePreview } from "./CertificatePreview";

interface CertificateCardProps {
  certificate: Certificate;
  studentName: string;
  onShare: (cert: Certificate) => void;
}

export function CertificateCard({ certificate, studentName, onShare }: CertificateCardProps) {
  const download = () => {
    // Real backend hands back a signed S3 URL; the frontend just triggers the
    // browser to fetch it. In the mock, fall back to a toast.
    if (certificate.downloadUrl && certificate.downloadUrl !== "#") {
      const a = document.createElement("a");
      a.href = certificate.downloadUrl;
      a.download = `${certificate.courseName}-certificate.pdf`;
      a.click();
    } else {
      toast.success("Download started (mock)");
    }
  };

  return (
    <Card className="flex flex-col overflow-hidden p-4 transition-shadow hover:shadow-md">
      <CertificatePreview
        studentName={studentName}
        courseName={certificate.courseName}
        issueDate={certificate.issueDate}
        certificateId={certificate.id}
      />
      <div className="mt-4 space-y-3">
        <div>
          <h3 className="line-clamp-2 text-sm font-semibold text-ink">{certificate.courseName}</h3>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Issued {format(new Date(certificate.issueDate), "PP")}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={download} className="flex-1" size="sm">
            <Download className="h-4 w-4" /> Download
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onShare(certificate)}
            className="flex-1"
          >
            <Share2 className="h-4 w-4" /> Share
          </Button>
        </div>
      </div>
    </Card>
  );
}
