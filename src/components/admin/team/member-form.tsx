"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FormFooter } from "@/components/admin/form/form-footer";
import { LanguageTabs, languageWithErrors, type LanguageCode } from "@/components/admin/form/language-tabs";
import { TextField } from "@/components/admin/form/text-field";
import { ImagePicker } from "@/components/admin/media/image-picker";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { PhotoOption, UploadActions } from "@/lib/admin/media";
import { getAdminNavItem } from "@/lib/admin/navigation";
import type { AdminActionResult } from "@/lib/admin/run-action";
import {
  memberFormSchema,
  memberLimits,
  teamPoleLabels,
  type AdminMember,
  type MemberFormValues,
} from "@/lib/admin/team";
import { teamPoles } from "@/lib/data/team";

const listPath = "/admin/equipe";

const emptyValues: MemberFormValues = {
  name: "",
  roleFr: "",
  roleEn: "",
  bioFr: "",
  bioEn: "",
  pole: "direction",
  photo: "",
  linkedin: "",
  email: "",
  published: true,
  isFounder: false,
  messageFr: "",
  messageEn: "",
};

type Props = {
  /** Absent : nouveau membre */
  item?: AdminMember;
  photos: PhotoOption[];
  uploadActions: UploadActions;
  onSave: (values: MemberFormValues, id?: string) => Promise<AdminActionResult>;
};

export function MemberForm({ item, photos, uploadActions, onSave }: Props) {
  const router = useRouter();
  const [language, setLanguage] = useState<LanguageCode>("fr");
  const { control, handleSubmit, formState } = useForm<MemberFormValues>({
    resolver: zodResolver(memberFormSchema),
    defaultValues: item ?? emptyValues,
  });
  const isFounder = useWatch({ control, name: "isFounder" });

  async function onSubmit(values: MemberFormValues) {
    const result = await onSave(values, item?.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(item ? "Modifications enregistrées" : "Membre ajouté", { description: values.name });
    router.push(listPath);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, (errors) => {
        setLanguage(languageWithErrors(language, errors));
        toast.error("Certains champs sont à corriger");
      })}
      className="flex flex-col gap-6"
    >
      <AdminPageHeader
        item={{
          ...getAdminNavItem(listPath),
          label: item ? "Modifier le membre" : "Nouveau membre",
          description: item?.name ?? "Présentez la personne en français et en anglais.",
        }}
        eyebrow="Équipe"
        back={{ href: listPath, label: "Toute l'équipe" }}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Présentation</CardTitle>
              <CardDescription>La présentation est facultative ; la fonction est demandée dans les deux langues.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <TextField control={control} name="name" label="Nom et prénom" />
              <LanguageTabs value={language} onChange={setLanguage} errors={formState.errors}>
                {({ value, label, suffix }) => (
                  <>
                    <TextField
                      control={control}
                      name={`role${suffix}`}
                      label={`Fonction (${label})`}
                      lang={value}
                      placeholder={value === "fr" ? "Ex. Responsable formation" : "E.g. Training Manager"}
                    />
                    <TextField
                      control={control}
                      name={`bio${suffix}`}
                      label={`Présentation (${label})`}
                      lang={value}
                      max={memberLimits.bio}
                      multiline="min-h-28"
                      description="Deux lignes sont visibles sur la carte, le reste dans « Voir le profil »."
                    />
                    {isFounder && (
                      <TextField
                        control={control}
                        name={`message${suffix}`}
                        label={`Le mot du fondateur (${label})`}
                        lang={value}
                        max={memberLimits.message}
                        multiline="min-h-40"
                        description="Affiché en grand sur la page À propos. Vide : la section est masquée."
                      />
                    )}
                  </>
                )}
              </LanguageTabs>
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Liens</CardTitle>
              <CardDescription>Facultatifs. Un lien vide n&apos;est pas affiché sur la carte.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-5">
                <TextField control={control} name="email" label="Email" type="email" placeholder="prenom@exemple.com" />
                <TextField
                  control={control}
                  name="linkedin"
                  label="Profil LinkedIn"
                  type="url"
                  placeholder="https://www.linkedin.com/in/…"
                />
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Photo</CardTitle>
              <CardDescription>Un portrait en hauteur, visage dans la moitié haute.</CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="photo"
                control={control}
                render={({ field }) => (
                  <ImagePicker
                    id="member-photo"
                    value={field.value}
                    onChange={field.onChange}
                    photos={photos}
                    uploadActions={uploadActions}
                    ratio={4 / 5}
                    position="50% 0%"
                    optional
                  />
                )}
              />
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Affichage</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-5">
                <Controller
                  name="pole"
                  control={control}
                  render={({ field }) => (
                    <Field className="gap-2">
                      <FieldLabel htmlFor="member-pole" className="font-semibold">
                        Pôle
                      </FieldLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="member-pole" className="w-full data-[size=default]:h-11">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {teamPoles.map((pole) => (
                            <SelectItem key={pole} value={pole}>
                              {teamPoleLabels[pole]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />
                <Controller
                  name="published"
                  control={control}
                  render={({ field }) => (
                    <Field orientation="horizontal" className="items-start justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <FieldLabel htmlFor="member-published" className="font-semibold">
                          Visible sur le site
                        </FieldLabel>
                        <FieldDescription>Page À propos, section Équipe.</FieldDescription>
                      </div>
                      <Switch id="member-published" checked={field.value} onCheckedChange={field.onChange} />
                    </Field>
                  )}
                />
                <Controller
                  name="isFounder"
                  control={control}
                  render={({ field }) => (
                    <Field orientation="horizontal" className="items-start justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <FieldLabel htmlFor="member-founder" className="font-semibold">
                          Fondateur
                        </FieldLabel>
                        <FieldDescription>Ajoute son mot sur la page À propos (une seule personne à la fois).</FieldDescription>
                      </div>
                      <Switch id="member-founder" checked={field.value} onCheckedChange={field.onChange} />
                    </Field>
                  )}
                />
              </FieldGroup>
            </CardContent>
          </Card>
        </div>
      </div>

      <FormFooter
        cancelHref={listPath}
        submitLabel={item ? "Enregistrer" : "Ajouter le membre"}
        submitting={formState.isSubmitting}
      />
    </form>
  );
}
