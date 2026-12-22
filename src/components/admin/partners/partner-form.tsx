"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FormFooter } from "@/components/admin/form/form-footer";
import { TextField } from "@/components/admin/form/text-field";
import { LogoField } from "@/components/admin/partners/logo-field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { UploadActions } from "@/lib/admin/media";
import { getAdminNavItem } from "@/lib/admin/navigation";
import {
  defaultNameColor,
  newPartnerSchema,
  partnerFormSchema,
  type AdminPartner,
  type LogoPreviewResult,
  type PartnerFormValues,
} from "@/lib/admin/partners";
import type { AdminActionResult } from "@/lib/admin/run-action";

const listPath = "/admin/partenaires";

type Props = {
  /** Absent : nouveau partenaire */
  item?: AdminPartner;
  uploadActions: UploadActions;
  onPreview: (src: string) => Promise<LogoPreviewResult>;
  onSave: (values: PartnerFormValues, id?: string) => Promise<AdminActionResult>;
};

export function PartnerForm({ item, uploadActions, onPreview, onSave }: Props) {
  const router = useRouter();
  const [logoBusy, setLogoBusy] = useState(false);
  const { control, handleSubmit, formState } = useForm<PartnerFormValues>({
    resolver: zodResolver(item ? partnerFormSchema : newPartnerSchema),
    defaultValues: {
      name: item?.name ?? "",
      website: item?.website ?? "",
      nameColor: item?.nameColor ?? "",
      published: item?.published ?? true,
      newLogo: null,
    },
  });
  const [name, nameColor] = useWatch({ control, name: ["name", "nameColor"] });

  async function onSubmit(values: PartnerFormValues) {
    const result = await onSave(values, item?.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(item ? "Modifications enregistrées" : "Partenaire ajouté", { description: values.name });
    router.push(listPath);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => toast.error("Certains champs sont à corriger"))}
      className="flex flex-col gap-6"
    >
      <AdminPageHeader
        item={{
          ...getAdminNavItem(listPath),
          label: item ? "Modifier le partenaire" : "Nouveau partenaire",
          description: item?.name ?? "Son logo défilera sur la page d'accueil.",
        }}
        eyebrow="Partenaires"
        back={{ href: listPath, label: "Tous les partenaires" }}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Partenaire</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-5">
                <TextField control={control} name="name" label="Nom" placeholder="Ex. Vodacom" />
                <TextField
                  control={control}
                  name="website"
                  label="Site web (facultatif)"
                  type="url"
                  placeholder="https://www.exemple.com"
                  description="Si vous le remplissez, un clic sur le logo ouvre ce site."
                />
              </FieldGroup>
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Logo</CardTitle>
              <CardDescription>Aperçu sur le fond du site. Les marges vides sont coupées automatiquement.</CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="newLogo"
                control={control}
                render={({ field, fieldState }) => (
                  <LogoField
                    value={field.value}
                    onChange={field.onChange}
                    current={item && { light: item.logo, dark: item.logoDark || item.logo }}
                    name={name}
                    nameColor={nameColor}
                    uploadActions={uploadActions}
                    onPreview={onPreview}
                    onBusyChange={setLogoBusy}
                    error={fieldState.error}
                  />
                )}
              />
            </CardContent>
          </Card>
        </div>

        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Affichage</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup className="gap-5">
              <Controller
                name="published"
                control={control}
                render={({ field }) => (
                  <Field orientation="horizontal" className="items-start justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                      <FieldLabel htmlFor="partner-published" className="font-semibold">
                        Visible sur le site
                      </FieldLabel>
                      <FieldDescription>Page d&apos;accueil, section Partenaires.</FieldDescription>
                    </div>
                    <Switch id="partner-published" checked={field.value} onCheckedChange={field.onChange} />
                  </Field>
                )}
              />
              <Controller
                name="nameColor"
                control={control}
                render={({ field }) => (
                  <>
                    <Field orientation="horizontal" className="items-start justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <FieldLabel htmlFor="partner-show-name" className="font-semibold">
                          Écrire le nom à côté
                        </FieldLabel>
                        <FieldDescription>Utile si le logo est un simple symbole, sans texte.</FieldDescription>
                      </div>
                      <Switch
                        id="partner-show-name"
                        checked={field.value !== ""}
                        onCheckedChange={(checked) => field.onChange(checked ? item?.nameColor || defaultNameColor : "")}
                      />
                    </Field>
                    {field.value && (
                      <Field orientation="horizontal" className="items-center justify-between gap-4">
                        <FieldLabel htmlFor="partner-name-color" className="font-semibold">
                          Couleur du nom
                        </FieldLabel>
                        <input
                          id="partner-name-color"
                          type="color"
                          value={field.value}
                          onChange={field.onChange}
                          className="h-9 w-14 shrink-0 cursor-pointer rounded-lg border bg-background p-1"
                        />
                      </Field>
                    )}
                  </>
                )}
              />
            </FieldGroup>
          </CardContent>
        </Card>
      </div>

      <FormFooter
        cancelHref={listPath}
        submitLabel={item ? "Enregistrer" : "Ajouter le partenaire"}
        submitting={formState.isSubmitting}
        waiting={logoBusy}
      />
    </form>
  );
}
