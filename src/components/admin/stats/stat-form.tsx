"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FormFooter } from "@/components/admin/form/form-footer";
import { LanguageTabs, languageWithErrors, type LanguageCode } from "@/components/admin/form/language-tabs";
import { TextField } from "@/components/admin/form/text-field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { getAdminNavItem } from "@/lib/admin/navigation";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { readFigure, statFormSchema, statLimits, type AdminStat, type StatFormValues } from "@/lib/admin/stats";

const listPath = "/admin/chiffres";

const emptyValues: StatFormValues = { value: "", suffix: "", labelFr: "", labelEn: "", published: true };

/** Le chiffre tel que le bandeau de l'accueil le montre, dans la langue ouverte */
function StatPreview({ control, language }: { control: Control<StatFormValues>; language: LanguageCode }) {
  const [value, suffix, labelFr, labelEn] = useWatch({ control, name: ["value", "suffix", "labelFr", "labelEn"] });
  const figure = readFigure(value);

  return (
    <div className="flex flex-col items-center rounded-2xl bg-primary px-4 py-8 text-center text-primary-foreground">
      <p lang={language} className="max-w-full text-xs font-bold tracking-[0.08em] text-balance break-words text-primary-foreground/75 uppercase">
        <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-[#f7d618] align-middle" />
        {(language === "en" ? labelEn : labelFr).trim() || "Libellé"}
      </p>
      <p className="mt-3 font-heading text-5xl leading-none font-extrabold tracking-tight tabular-nums">
        {figure === null ? "–" : new Intl.NumberFormat(language).format(figure)}
        {suffix.trim() && <span className="ml-1 align-top text-3xl">{suffix.trim()}</span>}
      </p>
    </div>
  );
}

type Props = {
  /** Absent : nouveau chiffre */
  item?: AdminStat;
  onSave: (values: StatFormValues, id?: string) => Promise<AdminActionResult>;
};

export function StatForm({ item, onSave }: Props) {
  const router = useRouter();
  const [language, setLanguage] = useState<LanguageCode>("fr");
  const { control, handleSubmit, formState } = useForm<StatFormValues>({
    resolver: zodResolver(statFormSchema),
    defaultValues: item ?? emptyValues,
  });

  async function onSubmit(values: StatFormValues) {
    const result = await onSave(values, item?.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(item ? "Modifications enregistrées" : "Chiffre ajouté", { description: values.labelFr });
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
          label: item ? "Modifier le chiffre" : "Nouveau chiffre",
          description: item?.name ?? "Un nombre et son libellé en français et en anglais.",
        }}
        eyebrow="Chiffres clés"
        back={{ href: listPath, label: "Tous les chiffres" }}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Contenu</CardTitle>
            <CardDescription>N&apos;indiquez que des chiffres que vous pouvez justifier.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="grid items-start gap-5 sm:grid-cols-2">
              <TextField control={control} name="value" label="Nombre" inputMode="numeric" placeholder="Ex. 700" />
              <TextField
                control={control}
                name="suffix"
                label="Signe après le nombre (facultatif)"
                placeholder="Ex. +"
                max={statLimits.suffix}
              />
            </div>
            <LanguageTabs value={language} onChange={setLanguage} errors={formState.errors}>
              {({ value, label, suffix }) => (
                <TextField
                  control={control}
                  name={`label${suffix}`}
                  label={`Libellé (${label})`}
                  lang={value}
                  max={statLimits.label}
                  placeholder={value === "fr" ? "Ex. Exposants accompagnés" : "E.g. Exhibitors supported"}
                />
              )}
            </LanguageTabs>
          </CardContent>
        </Card>

        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Affichage</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <StatPreview control={control} language={language} />
            <Controller
              name="published"
              control={control}
              render={({ field }) => (
                <Field orientation="horizontal" className="items-start justify-between gap-4">
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor="stat-published" className="font-semibold">
                      Visible sur le site
                    </FieldLabel>
                    <FieldDescription>Page d&apos;accueil, bandeau bleu.</FieldDescription>
                  </div>
                  <Switch id="stat-published" checked={field.value} onCheckedChange={field.onChange} />
                </Field>
              )}
            />
          </CardContent>
        </Card>
      </div>

      <FormFooter
        cancelHref={listPath}
        submitLabel={item ? "Enregistrer" : "Ajouter le chiffre"}
        submitting={formState.isSubmitting}
      />
    </form>
  );
}
