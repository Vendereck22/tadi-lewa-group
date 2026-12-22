"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fr } from "react-day-picker/locale";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FormFooter } from "@/components/admin/form/form-footer";
import { LanguageTabs, languageWithErrors, type LanguageCode } from "@/components/admin/form/language-tabs";
import { TextField } from "@/components/admin/form/text-field";
import { ImagePicker } from "@/components/admin/media/image-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { PhotoOption, UploadActions } from "@/lib/admin/media";
import {
  formatAdminDate,
  newsCategoryLabels,
  newsFormSchema,
  newsStatusLabels,
  newsStatuses,
  type AdminNews,
  type NewsFormValues,
} from "@/lib/admin/news";
import { getAdminNavItem } from "@/lib/admin/navigation";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { newsCategories } from "@/lib/data/news";
import { fromIsoDate, toIsoDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

const TITLE_MAX = 120;
const EXCERPT_MAX = 280;

const emptyValues: NewsFormValues = {
  titleFr: "",
  titleEn: "",
  excerptFr: "",
  excerptEn: "",
  category: "evenement",
  date: toIsoDate(new Date()),
  image: "",
  facebookUrl: "",
  featured: false,
  status: "brouillon",
};

type Props = {
  /** Absente : nouvelle actualité */
  item?: AdminNews;
  photos: PhotoOption[];
  uploadActions: UploadActions;
  onSave: (values: NewsFormValues, id?: string) => Promise<AdminActionResult>;
};

export function NewsForm({ item, photos, uploadActions, onSave }: Props) {
  const router = useRouter();
  const [language, setLanguage] = useState<LanguageCode>("fr");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const isNew = !item;

  const form = useForm<NewsFormValues>({
    resolver: zodResolver(newsFormSchema),
    defaultValues: item ?? emptyValues,
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: NewsFormValues) {
    const result = await onSave(values, item?.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(isNew ? "Actualité créée" : "Modifications enregistrées", { description: values.titleFr });
    router.push("/admin/actualites");
  }

  function onInvalid(fieldErrors: object) {
    setLanguage(languageWithErrors(language, fieldErrors));
    toast.error("Certains champs sont à corriger");
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="flex flex-col gap-6">
      <AdminPageHeader
        item={{
          ...getAdminNavItem("/admin/actualites"),
          label: isNew ? "Nouvelle actualité" : "Modifier l'actualité",
          description: isNew ? "Rédigez l'actualité en français et en anglais." : item.titleFr,
        }}
        eyebrow="Actualités"
        back={{ href: "/admin/actualites", label: "Toutes les actualités" }}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex flex-col gap-6">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Contenu</CardTitle>
              <CardDescription>Le titre et le résumé sont demandés dans les deux langues du site.</CardDescription>
            </CardHeader>
            <CardContent>
              <LanguageTabs value={language} onChange={setLanguage} errors={errors}>
                {({ value, label, suffix }) => (
                  <>
                    <TextField
                      control={form.control}
                      name={`title${suffix}`}
                      label={`Titre (${label})`}
                      lang={value}
                      max={TITLE_MAX}
                      placeholder={value === "fr" ? "Ex. MADE IN CONGO – 3e édition" : "E.g. MADE IN CONGO – 3rd edition"}
                    />
                    <TextField
                      control={form.control}
                      name={`excerpt${suffix}`}
                      label={`Résumé (${label})`}
                      lang={value}
                      max={EXCERPT_MAX}
                      multiline="min-h-28"
                      description="Affiché sous le titre, sur l'accueil et la page Actualités."
                    />
                  </>
                )}
              </LanguageTabs>
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Image</CardTitle>
              <CardDescription>Photo affichée sur la carte de l&apos;actualité.</CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="image"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-2">
                    <ImagePicker
                      id="news-image"
                      value={field.value}
                      onChange={field.onChange}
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
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-24">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Publication</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-5">
                <Controller
                  name="status"
                  control={form.control}
                  render={({ field }) => (
                    <Field className="gap-2">
                      <FieldLabel className="font-semibold">Statut</FieldLabel>
                      <RadioGroup value={field.value} onValueChange={field.onChange} className="gap-2">
                        {newsStatuses.map((status) => (
                          <Label
                            key={status}
                            htmlFor={`news-status-${status}`}
                            className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 font-normal has-[[data-state=checked]]:border-brand has-[[data-state=checked]]:bg-secondary"
                          >
                            <RadioGroupItem id={`news-status-${status}`} value={status} className="mt-0.5" />
                            <span className="flex flex-col gap-0.5">
                              <span className="font-semibold">{newsStatusLabels[status]}</span>
                              <span className="text-xs text-muted-foreground">
                                {status === "publie" ? "Visible sur le site." : "Enregistrée, mais pas encore visible."}
                              </span>
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    </Field>
                  )}
                />

                <Controller
                  name="date"
                  control={form.control}
                  render={({ field }) => (
                    <Field className="gap-2">
                      <FieldLabel htmlFor="news-date" className="font-semibold">
                        Date
                      </FieldLabel>
                      <div className="flex gap-2">
                        <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              id="news-date"
                              type="button"
                              variant="outline"
                              className={cn("h-11 flex-1 justify-between font-normal", !field.value && "text-muted-foreground")}
                            >
                              {formatAdminDate(field.value)}
                              <CalendarDays aria-hidden="true" className="text-muted-foreground" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto overflow-hidden p-0" align="end">
                            <Calendar
                              mode="single"
                              locale={fr}
                              selected={field.value ? fromIsoDate(field.value) : undefined}
                              defaultMonth={field.value ? fromIsoDate(field.value) : undefined}
                              onSelect={(date) => {
                                field.onChange(date ? toIsoDate(date) : null);
                                setCalendarOpen(false);
                              }}
                              autoFocus
                            />
                          </PopoverContent>
                        </Popover>
                        {field.value && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-11"
                            aria-label="Retirer la date"
                            onClick={() => field.onChange(null)}
                          >
                            <X />
                          </Button>
                        )}
                      </div>
                      <FieldDescription>Retirez la date si elle n&apos;est pas encore connue.</FieldDescription>
                    </Field>
                  )}
                />

                <Controller
                  name="featured"
                  control={form.control}
                  render={({ field }) => (
                    <Field orientation="horizontal" className="items-start justify-between gap-4">
                      <div className="flex flex-col gap-0.5">
                        <FieldLabel htmlFor="news-featured" className="font-semibold">
                          À la une
                        </FieldLabel>
                        <FieldDescription>Mise en avant en haut de la page Actualités (une seule à la fois).</FieldDescription>
                      </div>
                      <Switch id="news-featured" checked={field.value} onCheckedChange={field.onChange} />
                    </Field>
                  )}
                />
              </FieldGroup>
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Classement</CardTitle>
            </CardHeader>
            <CardContent>
              <FieldGroup className="gap-5">
                <Controller
                  name="category"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid} className="gap-2">
                      <FieldLabel htmlFor="news-category" className="font-semibold">
                        Catégorie
                      </FieldLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="news-category" aria-invalid={fieldState.invalid} className="w-full data-[size=default]:h-11">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {newsCategories.map((value) => (
                            <SelectItem key={value} value={value}>
                              {newsCategoryLabels[value]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
                <TextField
                  control={form.control}
                  name="facebookUrl"
                  label="Lien Facebook"
                  type="url"
                  placeholder="https://www.facebook.com/…"
                  description="Publication ouverte par le bouton « Voir sur Facebook ». Vide : page Facebook du groupe."
                />
              </FieldGroup>
            </CardContent>
          </Card>
        </div>
      </div>

      <FormFooter
        cancelHref="/admin/actualites"
        submitLabel={isNew ? "Créer l'actualité" : "Enregistrer"}
        submitting={isSubmitting}
      />
    </form>
  );
}
