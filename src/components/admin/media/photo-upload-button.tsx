"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhotoDropzone } from "@/components/admin/media/photo-dropzone";
import { usePhotoUpload } from "@/components/admin/media/use-photo-upload";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { UploadActions } from "@/lib/admin/media";

export function PhotoUploadButton(actions: UploadActions) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { uploads, busy, add, clear } = usePhotoUpload(actions, () => router.refresh());

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return; // l'envoi continue, on garde la progression à l'écran
        if (next) clear();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus /> Ajouter des photos
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle>Ajouter des photos</DialogTitle>
          <DialogDescription>Les grandes photos sont réduites automatiquement avant l&apos;envoi.</DialogDescription>
        </DialogHeader>
        <PhotoDropzone uploads={uploads} busy={busy} onFiles={add} />
        <DialogFooter>
          <Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>
            {busy ? "Envoi en cours…" : "Fermer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
