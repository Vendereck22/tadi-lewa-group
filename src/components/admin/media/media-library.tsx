"use client";

import { Loader2, Save, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { MediaItem, MediaTexts } from "@/lib/admin/media";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { cn } from "@/lib/utils";

type Props = {
  items: MediaItem[];
  onSave: (id: string, texts: MediaTexts) => Promise<AdminActionResult>;
  onDelete: (id: string) => Promise<AdminActionResult>;
};

const NO_TEXT = "Description à ajouter";

function PhotoDetails({ item, onSave, onDelete, onClose }: Omit<Props, "items"> & { item: MediaItem; onClose: () => void }) {
  const [saving, startSaving] = useTransition();
  const [deleting, startDeleting] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const { id } = item;
  const used = item.usage.length > 0;

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!id) return;
    const values = new FormData(event.currentTarget);
    startSaving(async () => {
      const result = await onSave(id, { altFr: String(values.get("altFr")), altEn: String(values.get("altEn")) });
      if (result.ok) {
        toast.success("Description enregistrée");
        onClose();
      } else toast.error(result.error);
    });
  }

  function remove() {
    if (!id) return;
    startDeleting(async () => {
      const result = await onDelete(id);
      setConfirming(false);
      if (result.ok) {
        toast.success("Photo supprimée");
        onClose();
      } else toast.error(result.error);
    });
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle className="pr-6 leading-snug">{item.altFr || NO_TEXT}</DialogTitle>
        <DialogDescription>{item.details || "Photo du site"}</DialogDescription>
      </DialogHeader>
      <div className="flex min-w-0 flex-col gap-5 overflow-y-auto p-1">
        <div className={cn("relative aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-muted", item.kind === "LOGOS" && "bg-white")}>
          <Image src={item.src} alt={item.altFr} fill sizes="(min-width: 640px) 40rem, 100vw" className="object-contain" />
        </div>
        <div className="text-sm">
          <p className="font-semibold">Utilisée dans</p>
          <p className="mt-1 text-muted-foreground">{used ? item.usage.join(", ") : "Pas encore utilisée sur le site."}</p>
        </div>
        {id ? (
          <form id="photo-texts" onSubmit={save}>
            <FieldGroup className="gap-4">
              <Field className="gap-2">
                <FieldLabel htmlFor="photo-alt-fr" className="font-semibold">
                  Description (Français)
                </FieldLabel>
                <Input
                  id="photo-alt-fr"
                  name="altFr"
                  lang="fr"
                  maxLength={200}
                  defaultValue={item.altFr}
                  placeholder="Ex. Participants à l'atelier de couture"
                  className="h-11 bg-background"
                />
              </Field>
              <Field className="gap-2">
                <FieldLabel htmlFor="photo-alt-en" className="font-semibold">
                  Description (English)
                </FieldLabel>
                <Input
                  id="photo-alt-en"
                  name="altEn"
                  lang="en"
                  maxLength={200}
                  defaultValue={item.altEn}
                  placeholder="E.g. Participants in the sewing workshop"
                  className="h-11 bg-background"
                />
              </Field>
              <p className="text-sm text-muted-foreground">
                Lue par Google et par les personnes malvoyantes. Elle n&apos;est pas affichée sur le site.
              </p>
            </FieldGroup>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            {item.kind === "LOGOS"
              ? "Ce logo se change dans la rubrique Partenaires."
              : "Cette image fait partie des fichiers du site : elle ne se modifie pas et ne se supprime pas ici."}
          </p>
        )}
      </div>
      {id && (
        <DialogFooter className="items-center gap-3 sm:justify-between">
          {used ? (
            <p className="text-sm text-muted-foreground">Pour la supprimer, remplacez-la d&apos;abord sur le site.</p>
          ) : (
            <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirming(true)}>
              <Trash2 /> Supprimer
            </Button>
          )}
          <Button type="submit" form="photo-texts" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" /> : <Save />} Enregistrer
          </Button>
        </DialogFooter>
      )}
      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Supprimer cette photo ?"
        text="Elle sera retirée définitivement de la médiathèque."
        pending={deleting}
        onConfirm={remove}
      />
    </>
  );
}

export function MediaLibrary({ items, onSave, onDelete }: Props) {
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
        {items.map((item) => (
          <li key={item.src}>
            <button
              type="button"
              onClick={() => {
                setSelected(item);
                setOpen(true);
              }}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl bg-card text-left shadow-card outline-none focus-visible:ring-3 focus-visible:ring-ring dark:bg-secondary/60"
            >
              <span className={cn("relative block aspect-[4/3] w-full bg-muted", item.kind === "LOGOS" && "bg-white")}>
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="(min-width: 1536px) 15vw, (min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                  className={item.kind === "LOGOS" ? "object-contain p-4" : "object-cover"}
                />
              </span>
              <span className="block p-3">
                <span className={cn("line-clamp-2 text-sm font-medium group-hover:text-brand", !item.altFr && "text-muted-foreground")}>
                  {item.altFr || NO_TEXT}
                </span>
                {item.kind === "AJOUTEES" && item.usage.length === 0 && (
                  <span className="mt-1 block text-xs text-muted-foreground">Pas encore utilisée</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92svh] grid-rows-[auto_1fr_auto] sm:max-w-2xl">
          {selected && (
            <PhotoDetails key={selected.src} item={selected} onSave={onSave} onDelete={onDelete} onClose={() => setOpen(false)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
