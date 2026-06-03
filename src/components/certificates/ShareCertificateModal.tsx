"use client";

import * as React from "react";
import { Copy, Check, Linkedin, Twitter, Facebook, Link as LinkIcon } from "lucide-react";
import toast from "react-hot-toast";
import type { Certificate } from "@/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ShareCertificateModalProps {
  open: boolean;
  certificate: Certificate | null;
  onClose: () => void;
}

export function ShareCertificateModal({
  open,
  certificate,
  onClose,
}: ShareCertificateModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!certificate) return null;

  const url = certificate.shareUrl;
  const text = `I just earned my "${certificate.courseName}" certificate from Akshar Academy.`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy — please copy manually");
    }
  };

  const socialLinks = [
    {
      label: "LinkedIn",
      icon: Linkedin,
      // LinkedIn's "share offsite" URL — best for credentials.
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
    {
      label: "Twitter",
      icon: Twitter,
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
    {
      label: "Facebook",
      icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Share your certificate"
      description="Send your verified certificate link to networks or contacts."
    >
      <div className="mt-4 space-y-4">
        {/* Copyable link */}
        <div>
          <p className="mb-1.5 text-xs font-medium text-ink">Public verification link</p>
          <div className="flex items-stretch overflow-hidden rounded-md border border-input bg-white">
            <div className="flex items-center px-3 text-ink-secondary">
              <LinkIcon className="h-4 w-4" />
            </div>
            <input
              readOnly
              value={url}
              className="min-w-0 flex-1 bg-transparent px-2 py-2 font-mono text-xs text-ink focus:outline-none"
              onFocus={(e) => e.currentTarget.select()}
            />
            <button
              type="button"
              onClick={copy}
              className="flex items-center gap-1.5 border-l border-input bg-surface px-3 text-xs font-semibold text-brand transition-colors hover:bg-brand-50"
              aria-label="Copy link"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-success" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>

        {/* Social share */}
        <div>
          <p className="mb-2 text-xs font-medium text-ink">Share on</p>
          <div className="grid grid-cols-3 gap-2">
            {socialLinks.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md border border-border bg-white py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface"
              >
                <s.icon className="h-4 w-4 text-brand" />
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="ghost" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
