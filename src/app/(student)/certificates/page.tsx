"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Award } from "lucide-react";
import type { Certificate } from "@/types";
import { api } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { CertificateCard } from "@/components/certificates/CertificateCard";
import { ShareCertificateModal } from "@/components/certificates/ShareCertificateModal";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";

export default function CertificatesPage() {
  const { user } = useAuth();
  const { data: certificates, isLoading } = useQuery({
    queryKey: ["certificates"],
    queryFn: () => api.getCertificates(),
    staleTime: 5 * 60 * 1000,
  });

  const [shareCert, setShareCert] = React.useState<Certificate | null>(null);

  if (isLoading || !certificates) return <CertificatesSkeleton />;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-ink">Certificates</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          {certificates.length === 0
            ? "Complete a course to earn your first certificate."
            : `You've earned ${certificates.length} certificate${certificates.length === 1 ? "" : "s"}.`}
        </p>
      </div>

      {certificates.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates yet"
          description="Complete a course to earn your first certificate. You'll be able to download and share it from here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {certificates.map((cert) => (
            <CertificateCard
              key={cert.id}
              certificate={cert}
              studentName={user?.name ?? "Student"}
              onShare={setShareCert}
            />
          ))}
        </div>
      )}

      <ShareCertificateModal
        open={!!shareCert}
        certificate={shareCert}
        onClose={() => setShareCert(null)}
      />
    </div>
  );
}

function CertificatesSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-72" />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-72" />
        ))}
      </div>
    </div>
  );
}
