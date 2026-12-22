"use client";

import { Check, ImageIcon } from "lucide-react";
import Image from "next/image";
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
import type { PhotoOption, UploadActions } from "@/lib/admin/media";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  value: string;
  onChange: (src: string) => void;
  photos: PhotoOption[];
  uploadActions: UploadActions;
  invalid?: boolean;
  /** Largeur ÷ hauteur de l'aperçu */
  ratio?: number;
  /** Point de la photo gardé visible dans l'aperçu (CSS object-position) */
  position?: string;
  /** Permet de retirer la photo */
  optional?: boolean;
};

/** Choix d'une photo de la médiathèque, ou envoi d'une nouvelle */
export function ImagePicker({
  id,
  value,
  onChange,
  photos,
  uploadActions,
  invalid,
  ratio = 16 / 10,
  position,
  optional,
}: Props) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(value);
  const [added, setAdded] = useState<PhotoOption[]>([]);
  const { uploads, busy, add, clear } = usePhotoUpload(uploadActions, (src) => {
    setAdded((list) => [{ src, alt: "" }, ...list]);
    setSelected(src);
  });
  const options = [...added.filter(({ src }) => !photos.some((photo) => photo.src === src)), ...photos];
  const current = options.find((photo) => photo.src === value);

  return (
    <div className="flex flex-col gap-3">
      <div
        style={{ aspectRatio: ratio }}
        className={cn("relative overflow-hidden rounded-xl border bg-muted", invalid && "border-destructive")}
      >
        {value ? (
          <Image
            src={value}
            alt={current?.alt ?? ""}
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            style={{ objectPosition: position }}
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageIcon aria-hidden="true" className="size-8" />
            <span className="text-sm">Aucune image choisie</span>
          </div>
        )}
      </div>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) setSelected(value);
          if (next && !busy) clear();
        }}
      >
        <DialogTrigger asChild>
          <Button id={id} type="button" variant="outline" aria-invalid={invalid} className="w-full">
            <ImageIcon />
            {value ? "Changer l'image" : "Choisir une image"}
          </Button>
        </DialogTrigger>
        {optional && value && (
          <Button type="button" variant="ghost" onClick={() => onChange("")}>
            Retirer l&apos;image
          </Button>
        )}
        <DialogContent className="max-h-[90svh] grid-rows-[auto_auto_1fr_auto] sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Choisir une image</DialogTitle>
            <DialogDescription>Prenez une photo de la médiathèque ou envoyez-en une nouvelle.</DialogDescription>
          </DialogHeader>
          <PhotoDropzone single uploads={uploads} busy={busy} onFiles={add} />
          <ul role="listbox" aria-label="Photos" className="-mx-1 grid grid-cols-2 gap-3 overflow-y-auto p-1 sm:grid-cols-3">
            {options.map((photo) => {
              const active = photo.src === selected;
              return (
                <li key={photo.src} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => setSelected(photo.src)}
                    onDoubleClick={() => {
                      onChange(photo.src);
                      setOpen(false);
                    }}
                    title={photo.alt}
                    className={cn(
                      "relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted ring-offset-2 ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active && "ring-3 ring-brand",
                    )}
                  >
                    <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 240px, 45vw" className="object-cover" />
                    {active && (
                      <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-brand text-brand-foreground">
                        <Check className="size-4" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button
              type="button"
              disabled={!selected || busy}
              onClick={() => {
                onChange(selected);
                setOpen(false);
              }}
            >
              Utiliser cette image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
