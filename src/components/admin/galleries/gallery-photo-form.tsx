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
import { PhotoFraming } from "@/components/admin/media/photo-framing";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Gallery } from "@/generated/prisma/enums";
import {
  galleries,
  galleryFormSchema,
  galleryHref,
  personalLimits,
  sectorLabels,
  type AdminGalleryPhoto,
  type GalleryFormValues,
} from "@/lib/admin/galleries";
import type { PhotoOption, UploadActions } from "@/lib/admin/media";
import { getAdminNavItem } from "@/lib/admin/navigation";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { entrepreneurSectors } from "@/lib/data/galleries";
import { CENTERED } from "@/lib/data/page-photos";

/** Format des cartes du site : 4 de large pour 5 de haut */
const CARD_RATIO = 4 / 5;

const emptyValues: Omit<GalleryFormValues, "gallery"> = {
  photo: "",
  position: CENTERED,
  titleFr: "",
  titleEn: "",
  subtitleFr: "",
  subtitleEn: "",
  sector: "alimentation",
  brand: "",
  personName: "",
  published: true,
};

type Props = {
  gallery: Gallery;
  /** Absent : nouvelle photo */
  item?: AdminGalleryPhoto;
  photos: PhotoOption[];
  uploadActions: UploadActions;
  onSave: (values: GalleryFormValues, id?: string) => Promise<AdminActionResult>;
};

export function GalleryPhotoForm({ gallery, item, photos, uploadActions, onSave }: Props) {
  const router = useRouter();
  const [language, setLanguage] = useState<LanguageCode>("fr");
  const { control, handleSubmit, setValue, formState } = useForm<GalleryFormValues>({
    resolver: zodResolver(galleryFormSchema),
    defaultValues: item ?? { ...emptyValues, gallery },
  });
  const [photo, position] = useWatch({ control, name: ["photo", "position"] });
  const { label, place, title, subtitle, cropped } = galleries[gallery];
  const listHref = galleryHref(gallery);

  async function onSubmit(values: GalleryFormValues) {
    const result = await onSave(values, item?.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(item ? "Modifications enregistrées" : "Photo ajoutée", { description: `Galerie ${label}` });
    router.push(listHref);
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
          ...getAdminNavItem("/admin/galeries"),
          label: item ? "Modifier la photo" : "Nouvelle photo",
          description: item?.name ?? `${place}.`,
        }}
        eyebrow={`Galerie ${label}`}
        back={{ href: listHref, label: "Toute la galerie" }}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Textes</CardTitle>
              <CardDescription>
                {subtitle.required
                  ? "Demandés dans les deux langues du site."
                  : "Facultatifs. Sans nom, le site affiche « Panéliste »."}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              {gallery === "PANELISTES" && (
                <TextField control={control} name="personName" label="Nom et prénom" max={personalLimits.personName} />
              )}
              <LanguageTabs value={language} onChange={setLanguage} errors={formState.errors}>
                {({ value, label: languageLabel, suffix }) => (
                  <>
                    {title && (
                      <TextField
                        control={control}
                        name={`title${suffix}`}
                        label={`${title.label} (${languageLabel})`}
                        lang={value}
                        max={title.max}
                        placeholder={title.placeholder[value]}
                      />
                    )}
                    <TextField
                      control={control}
                      name={`subtitle${suffix}`}
                      label={`${subtitle.label} (${languageLabel})`}
                      lang={value}
                      max={subtitle.max}
                      placeholder={subtitle.placeholder[value]}
                      description={subtitle.description}
                    />
                  </>
                )}
              </LanguageTabs>
              {gallery === "ENTREPRENEURS" && (
                <TextField
                  control={control}
                  name="brand"
                  label="Marque (facultative)"
                  max={personalLimits.brand}
                  placeholder="Ex. Munkoyo"
                  description="Si vous la remplissez, elle s'affiche à la place du produit."
                />
              )}
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Affichage</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-5">
                {gallery === "ENTREPRENEURS" && (
                  <Controller
                    name="sector"
                    control={control}
                    render={({ field }) => (
                      <Field className="gap-2">
                        <FieldLabel htmlFor="photo-sector" className="font-semibold">
                          Secteur
                        </FieldLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger id="photo-sector" className="w-full data-[size=default]:h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {entrepreneurSectors.map((sector) => (
                              <SelectItem key={sector} value={sector}>
                                {sectorLabels[sector]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </Field>
                    )}
                  />
                )}
                <Controller
                  name="published"
                  control={control}
                  render={({ field }) => (
                    <Field orientation="horizontal" className="items-start justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <FieldLabel htmlFor="photo-published" className="font-semibold">
                          Visible sur le site
                        </FieldLabel>
                        <FieldDescription>{place}.</FieldDescription>
                      </div>
                      <Switch id="photo-published" checked={field.value} onCheckedChange={field.onChange} />
                    </Field>
                  )}
                />
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Photo</CardTitle>
            <CardDescription>
              {cropped ? "Aperçu du recadrage sur le site." : "Affichée en entier sur le site."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <Controller
              name="photo"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <ImagePicker
                    id="gallery-photo"
                    value={field.value}
                    onChange={(src) => {
                      if (src !== field.value) setValue("position", CENTERED);
                      field.onChange(src);
                    }}
                    photos={photos}
                    uploadActions={uploadActions}
                    invalid={fieldState.invalid}
                    ratio={cropped ? CARD_RATIO : undefined}
                    position={position}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            {cropped && photo && (
              <PhotoFraming
                key={photo}
                src={photo}
                value={position}
                onChange={(next) => setValue("position", next)}
                ratio={CARD_RATIO}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <FormFooter
        cancelHref={listHref}
        submitLabel={item ? "Enregistrer" : "Ajouter la photo"}
        submitting={formState.isSubmitting}
      />
    </form>
  );
}
