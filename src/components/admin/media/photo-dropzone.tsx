"use client";

import { CircleAlert, CircleCheck, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import type { PhotoUpload } from "@/components/admin/media/use-photo-upload";
import { cn } from "@/lib/utils";

type Props = {
  uploads: PhotoUpload[];
  busy: boolean;
  onFiles: (files: File[]) => void;
  /** Une seule photo à la fois, dans une présentation réduite */
  single?: boolean;
  label?: string;
  hint?: string;
};

export function PhotoDropzone({
  uploads,
  busy,
  onFiles,
  single,
  label = single ? "Envoyer une nouvelle photo" : "Choisissez des photos ou déposez-les ici",
  hint = "JPG, PNG, WebP ou photo d'iPhone (HEIC)",
}: Props) {
  const [dragging, setDragging] = useState(false);
  const choose = (files: FileList | null) => onFiles([...(files ?? [])].slice(0, single ? 1 : undefined));

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          choose(event.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer items-center justify-center gap-x-4 gap-y-2 rounded-xl bg-secondary px-5 text-center transition-colors hover:bg-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          single ? "py-4 text-left" : "flex-col py-10",
          dragging && "bg-accent ring-2 ring-brand",
          busy && "pointer-events-none opacity-60",
        )}
      >
        <Upload aria-hidden="true" className={cn("shrink-0 text-brand", single ? "size-5" : "size-7")} />
        <span>
          <span className="block font-semibold">{label}</span>
          <span className="mt-0.5 block text-sm text-muted-foreground">{hint}</span>
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic,.heic"
          multiple={!single}
          disabled={busy}
          className="sr-only"
          onChange={(event) => {
            choose(event.target.files);
            event.target.value = "";
          }}
        />
      </label>

      {uploads.length > 0 && (
        <ul aria-live="polite" className="flex max-h-60 flex-col gap-3 overflow-y-auto">
          {uploads.map((upload) => (
            <li key={upload.id} className="flex items-center gap-3 text-sm">
              {upload.status === "ok" ? (
                <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-brand" />
              ) : upload.status === "erreur" ? (
                <CircleAlert aria-hidden="true" className="size-5 shrink-0 text-destructive" />
              ) : (
                <Loader2 aria-hidden="true" className="size-5 shrink-0 animate-spin text-muted-foreground" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{upload.name}</span>
                {upload.status === "erreur" ? (
                  <span className="block text-destructive">{upload.error}</span>
                ) : (
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-brand transition-[width]" style={{ width: `${upload.progress}%` }} />
                  </span>
                )}
              </span>
              <span className="w-20 shrink-0 text-right text-muted-foreground tabular-nums">
                {upload.status === "ok" ? "Terminé" : upload.status === "envoi" ? `${upload.progress} %` : ""}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
