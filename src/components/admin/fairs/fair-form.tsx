"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { DateField } from "@/components/admin/form/date-field";
import { FormFooter } from "@/components/admin/form/form-footer";
import { TextField } from "@/components/admin/form/text-field";
import { Card, CardContent } from "@/components/ui/card";
import { fairFormSchema, fairHref, fairLimits, fairsPath, giveTableHref, type FairFormValues } from "@/lib/admin/fairs";
import { getAdminNavItem } from "@/lib/admin/navigation";
import type { AdminActionResult } from "@/lib/admin/run-action";

const emptyValues: FairFormValues = { name: "", startsOn: "", endsOn: "", tableCount: "" };

type Props = {
  /** Absent : nouvelle foire */
  item?: FairFormValues & { id: string };
  /** Exposant qui attend cette foire : retour à sa fiche une fois la foire créée */
  placing?: string;
  onSave: (values: FairFormValues, id?: string) => Promise<AdminActionResult>;
};

export function FairForm({ item, placing, onSave }: Props) {
  const router = useRouter();
  const { control, handleSubmit, formState } = useForm<FairFormValues>({
    resolver: zodResolver(fairFormSchema),
    defaultValues: item ?? emptyValues,
  });
  const startsOn = useWatch({ control, name: "startsOn" });
  const backHref = item ? fairHref(item.id) : giveTableHref(placing);

  async function onSubmit(values: FairFormValues) {
    const result = await onSave(values, item?.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(item ? "Modifications enregistrées" : "Foire créée", { description: values.name });
    router.push(backHref);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => toast.error("Certains champs sont à corriger"))}
      className="flex flex-col gap-6"
    >
      <AdminPageHeader
        item={{
          ...getAdminNavItem(fairsPath),
          label: item ? "Modifier la foire" : "Nouvelle foire",
          description: item?.name ?? "Son nom, ses dates et le nombre de tables à donner aux exposants.",
        }}
        eyebrow="Foires et tables"
        back={{ href: backHref, label: item ? "Tables de la foire" : "Foires et tables" }}
      />

      <Card className="max-w-3xl">
        <CardContent className="flex flex-col gap-6">
          <TextField control={control} name="name" label="Nom" max={fairLimits.name} placeholder="Ex. MADE IN CONGO, 3e édition" />
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <DateField control={control} name="startsOn" label="Premier jour" />
            <DateField control={control} name="endsOn" label="Dernier jour" openAt={startsOn} />
          </div>
          <TextField
            control={control}
            name="tableCount"
            label="Nombre de tables"
            inputMode="numeric"
            placeholder="Ex. 40"
            description="Elles sont numérotées à partir de 1. Vous pourrez changer ce nombre plus tard."
          />
        </CardContent>
      </Card>

      <FormFooter
        cancelHref={backHref}
        submitLabel={item ? "Enregistrer" : "Créer la foire"}
        submitting={formState.isSubmitting}
      />
    </form>
  );
}
