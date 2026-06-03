"use client";

import * as React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import { Download, Share2, Trophy, Hourglass } from "lucide-react";
import toast from "react-hot-toast";
import type { Certificate } from "@/types";
import { api } from "@/lib/api";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CertificatePreview } from "./CertificatePreview";
import { ShareCertificateModal } from "./ShareCertificateModal";
import { ROUTES } from "@/constants";

interface CompletionCelebrationModalProps {
  open: boolean;
  onClose: () => void;
  courseId: string;
  courseName: string;
  studentName: string;
}

function fireConfetti() {
  // Two short bursts from the lower edges — feels celebratory but not noisy.
  const opts = { spread: 70, startVelocity: 45, particleCount: 70, ticks: 200 };
  confetti({ ...opts, angle: 60, origin: { x: 0.1, y: 0.9 } });
  confetti({ ...opts, angle: 120, origin: { x: 0.9, y: 0.9 } });
}

/**
 * Course-completion celebration. Polls for the certificate every 3 seconds —
 * if it isn't issued yet it shows the "preparing" state, and switches to the
 * ready state (with confetti) the moment the cert appears (Phase 8.2).
 */
export function CompletionCelebrationModal({
  open,
  onClose,
  courseId,
  courseName,
  studentName,
}: CompletionCelebrationModalProps) {
  const [shareOpen, setShareOpen] = React.useState(false);

  const { data: certificate } = useQuery({
    queryKey: ["certificate-for-course", courseId],
    queryFn: () => api.getCertificateForCourse(courseId),
    enabled: open,
    // Poll every 3s until issued (Phase 8.2). Stop once we have one.
    refetchInterval: (q) => (q.state.data ? false : 3000),
  });

  // Fire confetti exactly once — when the certificate first arrives.
  const firedRef = React.useRef(false);
  React.useEffect(() => {
    if (open && certificate && !firedRef.current) {
      firedRef.current = true;
      fireConfetti();
      // Second wave for emphasis.
      setTimeout(fireConfetti, 350);
    }
    if (!open) firedRef.current = false;
  }, [open, certificate]);

  const download = () => {
    if (!certificate) return;
    toast.success("Download started (mock)");
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} hideClose className="max-w-2xl p-0">
        {certificate ? (
          <div className="p-8 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent-600">
              <Trophy className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-ink">Congratulations! 🎉</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-ink-secondary">
              You&apos;ve completed{" "}
              <span className="font-semibold text-ink">{courseName}</span>. Your certificate is
              ready.
            </p>

            <div className="mx-auto mt-6 max-w-md">
              <CertificatePreview
                studentName={studentName}
                courseName={certificate.courseName}
                issueDate={certificate.issueDate}
                certificateId={certificate.id}
              />
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={download}>
                <Download className="h-4 w-4" /> Download
              </Button>
              <Button variant="secondary" onClick={() => setShareOpen(true)}>
                <Share2 className="h-4 w-4" /> Share
              </Button>
              <Link href={ROUTES.certificates}>
                <Button variant="ghost">View all certificates</Button>
              </Link>
              <Button variant="ghost" onClick={onClose}>
                Keep reviewing
              </Button>
            </div>
          </div>
        ) : (
          // Preparing state — backend is generating the PDF (Phase 8.2).
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand">
              <Hourglass className="h-7 w-7" />
              <Spinner className="absolute inset-0 m-auto h-16 w-16 text-brand/30" />
            </div>
            <h2 className="text-xl font-bold text-ink">
              Your certificate is being prepared…
            </h2>
            <p className="mt-2 max-w-sm text-sm text-ink-secondary">
              We&apos;re generating your certificate for{" "}
              <span className="font-semibold text-ink">{courseName}</span>. This usually takes
              just a few seconds.
            </p>
            <Button variant="ghost" className="mt-6" onClick={onClose}>
              Close — I&apos;ll come back
            </Button>
          </div>
        )}
      </Dialog>

      <ShareCertificateModal
        open={shareOpen}
        certificate={certificate ?? null}
        onClose={() => setShareOpen(false)}
      />
    </>
  );
}
