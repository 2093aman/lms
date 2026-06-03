"use client";

import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { Camera, Check, X } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";

const ACCEPTED = ["image/jpeg", "image/png"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

/** Avatar with hover-overlay edit, file picker, preview, save/cancel (Phase 10.2). */
export function AvatarUploader() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Local preview state — only persisted after a successful save.
  const [preview, setPreview] = React.useState<string | null>(null);
  const dirty = preview !== null;

  const onPick = () => inputRef.current?.click();

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      toast.error("Please choose a JPG or PNG image");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error(`Image must be ${formatBytes(MAX_SIZE)} or smaller`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const saveMutation = useMutation({
    meta: { skipGlobalError: true },
    mutationFn: () => api.updateProfile({ avatar: preview! }),
    onSuccess: (updated) => {
      setUser(updated);
      setPreview(null);
      toast.success("Profile photo updated");
    },
    onError: () => toast.error("Couldn't update your photo. Please try again."),
  });

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-5">
      <div className="relative">
        <Avatar
          src={preview ?? user?.avatar}
          name={user?.name ?? "Student"}
          size={104}
          className="ring-4 ring-white shadow-md"
        />
        <button
          type="button"
          onClick={onPick}
          aria-label="Change profile photo"
          className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/0 text-white opacity-0 transition-all hover:bg-ink/45 hover:opacity-100 focus-visible:bg-ink/45 focus-visible:opacity-100"
        >
          <Camera className="h-6 w-6" />
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED.join(",")}
          onChange={onFile}
          className="hidden"
        />
      </div>

      <div className="flex flex-col items-center gap-2 sm:items-start sm:py-2">
        <p className="text-sm font-medium text-ink">Profile photo</p>
        <p className="max-w-xs text-center text-xs text-ink-secondary sm:text-left">
          JPG or PNG, up to {formatBytes(MAX_SIZE)}. Click your photo to choose a new one.
        </p>
        {dirty && (
          <div className="mt-1 flex gap-2">
            <Button
              size="sm"
              onClick={() => saveMutation.mutate()}
              loading={saveMutation.isPending}
            >
              <Check className="h-4 w-4" /> Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setPreview(null)}
              disabled={saveMutation.isPending}
            >
              <X className="h-4 w-4" /> Cancel
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
