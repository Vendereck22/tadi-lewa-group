"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { TextField } from "@/components/admin/form/text-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { exhibitorLimits, exhibitorSchema, type ExhibitorValues } from "@/lib/admin/registrations";
import type { AdminActionResult } from "@/lib/admin/run-action";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: ExhibitorValues;
  onSave: (values: ExhibitorValues) => Promise<AdminActionResult>;
  onSaved?: (values: ExhibitorValues) => void;
};

function DetailsForm({ values, onSave, onSaved, onOpenChange }: Omit<Props, "open">) {
  const { control, handleSubmit, formState } = useForm<ExhibitorValues>({
    resolver: zodResolver(exhibitorSchema),
    defaultValues: values,
  });

  async function onSubmit(next: ExhibitorValues) {
    const result = await onSave(next);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    onSaved?.(next);
    onOpenChange(false);
    toast.success("Fiche enregistrée", { description: next.name });
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <TextField control={control} name="name" label="Nom, post-nom et prénom" max={exhibitorLimits.name} />
      <TextField control={control} name="company" label="Nom de l'entreprise" max={exhibitorLimits.company} />
      <TextField
        control={control}
        name="email"
        label="Email"
        type="email"
        description="La confirmation et le badge partent à cette adresse."
      />
      <TextField control={control} name="phone" label="Téléphone" type="tel" />
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Annuler
          </Button>
        </DialogClose>
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting && <Loader2 className="animate-spin" />} Enregistrer
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ExhibitorDetailsDialog({ open, onOpenChange, ...form }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Modifier la fiche</DialogTitle>
          <DialogDescription>Le nom et l&apos;entreprise sont écrits sur le badge.</DialogDescription>
        </DialogHeader>
        <DetailsForm {...form} onOpenChange={onOpenChange} />
      </DialogContent>
    </Dialog>
  );
}
