"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FormFooter } from "@/components/admin/form/form-footer";
import { ImagePicker } from "@/components/admin/media/image-picker";
import { PhotoFraming } from "@/components/admin/media/photo-framing";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import type { PhotoOption, UploadActions } from "@/lib/admin/media";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { pageOf, pagePhotoFormSchema, pagePhotoInfo, type PagePhotoFormValues } from "@/lib/admin/page-photos";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { settingsHref, settingsPath } from "@/lib/admin/settings";
import { CENTERED, type PagePhotoKey } from "@/lib/data/page-photos";

type Props = {
  photoKey: PagePhotoKey;
  values: PagePhotoFormValues;
  photos: PhotoOption[];
  uploadActions: UploadActions;
  onSave: (key: PagePhotoKey, values: PagePhotoFormValues) => Promise<AdminActionResult>;
};

export function PagePhotoForm({ photoKey, values, photos, uploadActions, onSave }: Props) {
  const router = useRouter();
  const { control, handleSubmit, setValue, formState } = useForm<PagePhotoFormValues>({
    resolver: zodResolver(pagePhotoFormSchema),
    defaultValues: values,
  });
  const [photo, position] = useWatch({ control, name: ["photo", "position"] });
  const { label, ratio, note } = pagePhotoInfo[photoKey];
  const listHref = settingsHref("photos");

  async function onSubmit(next: PagePhotoFormValues) {
    const result = await onSave(photoKey, next);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success("Photo enregistrée", { description: label });
    router.push(listHref);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => toast.error("Choisissez une photo"))}
      className="flex flex-col gap-6"
    >
      <AdminPageHeader
        item={{ ...getAdminNavItem(settingsPath), label, description: "Changez la photo ou son cadrage." }}
        eyebrow={`Page ${pageOf(photoKey)}`}
        back={{ href: listHref, label: "Toutes les photos des pages" }}
      />

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Photo</CardTitle>
            <CardDescription>
              Une nouvelle photo se décrit dans la Médiathèque, pour les personnes qui ne voient pas l&apos;image.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              name="photo"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <ImagePicker
                    id="page-photo"
                    value={field.value}
                    onChange={(src) => {
                      if (src !== field.value) setValue("position", CENTERED);
                      field.onChange(src);
                    }}
                    photos={photos}
                    uploadActions={uploadActions}
                    invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </CardContent>
        </Card>

        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Sur le site</CardTitle>
            {note && <CardDescription>{note}</CardDescription>}
          </CardHeader>
          <CardContent>
            <PhotoFraming
              key={photo}
              src={photo}
              value={position}
              onChange={(next) => setValue("position", next)}
              ratio={ratio}
            />
          </CardContent>
        </Card>
      </div>

      <FormFooter cancelHref={listHref} submitLabel="Enregistrer" submitting={formState.isSubmitting} />
    </form>
  );
}
