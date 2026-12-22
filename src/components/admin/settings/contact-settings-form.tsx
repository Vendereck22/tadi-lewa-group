"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { FormFooter } from "@/components/admin/form/form-footer";
import { LanguageTabs, languageWithErrors, type LanguageCode } from "@/components/admin/form/language-tabs";
import { TextField } from "@/components/admin/form/text-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { contactFormSchema, contactLimits, type ContactFormValues } from "@/lib/admin/settings";
import { mapLinks } from "@/lib/data/site";

type Props = {
  values: ContactFormValues;
  onSave: (values: ContactFormValues) => Promise<AdminActionResult>;
};

export function ContactSettingsForm({ values, onSave }: Props) {
  const [language, setLanguage] = useState<LanguageCode>("fr");
  const { control, handleSubmit, formState } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: values,
  });
  const map = useWatch({ control, name: "map" });

  async function onSubmit(next: ContactFormValues) {
    const result = await onSave(next);
    if (result.ok) toast.success("Coordonnées enregistrées", { description: "Le site est à jour." });
    else toast.error(result.error);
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
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="gap-5">
          <CardHeader>
            <CardTitle className="font-heading text-lg">Adresse et horaires</CardTitle>
            <CardDescription>Demandés dans les deux langues du site.</CardDescription>
          </CardHeader>
          <CardContent>
            <LanguageTabs value={language} onChange={setLanguage} errors={formState.errors}>
              {({ value, label, suffix }) => (
                <>
                  <TextField
                    control={control}
                    name={`address${suffix}`}
                    label={`Adresse (${label})`}
                    lang={value}
                    multiline="min-h-24"
                    description="Page d'accueil et page Contact. Allez à la ligne comme sur une enveloppe."
                  />
                  <TextField
                    control={control}
                    name={`shortAddress${suffix}`}
                    label={`Adresse courte (${label})`}
                    lang={value}
                    max={contactLimits.shortAddress}
                    description="En haut de chaque page, sur ordinateur et tablette."
                  />
                  <TextField
                    control={control}
                    name={`hours${suffix}`}
                    label={`Horaires (${label})`}
                    lang={value}
                    multiline="min-h-20"
                    description="Une ligne par jour ou groupe de jours."
                  />
                  <TextField
                    control={control}
                    name={`shortHours${suffix}`}
                    label={`Horaires courts (${label})`}
                    lang={value}
                    max={contactLimits.shortHours}
                    description="En haut de chaque page."
                  />
                </>
              )}
            </LanguageTabs>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Email et téléphones</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <TextField
                control={control}
                name="email"
                label="Email"
                type="email"
                description="Affiché sur le site. Reçoit aussi une alerte à chaque inscription et à chaque message."
              />
              <TextField
                control={control}
                name="phone"
                label="Téléphone principal"
                type="tel"
                description="Affiché en haut de chaque page."
              />
              <TextField control={control} name="secondPhone" label="Autre téléphone (facultatif)" type="tel" />
              <TextField
                control={control}
                name="whatsapp"
                label="WhatsApp (facultatif)"
                type="tel"
                description="Vide : le bouton WhatsApp n'est pas affiché."
              />
            </CardContent>
          </Card>

          <Card className="gap-5">
            <CardHeader>
              <CardTitle className="font-heading text-lg">Carte</CardTitle>
              <CardDescription>Page Contact.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <TextField
                control={control}
                name="map"
                label="Lieu cherché par Google Maps"
                description="Une adresse, ou des coordonnées GPS pour un point exact (ex. -4.3512, 15.2470)."
              />
              {map.trim() && (
                <Button asChild variant="outline" className="w-full">
                  <a href={mapLinks(map).search} target="_blank" rel="noopener noreferrer">
                    Vérifier sur Google Maps <ExternalLink />
                    <span className="sr-only">(nouvel onglet)</span>
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <FormFooter submitLabel="Enregistrer" submitting={formState.isSubmitting} />
    </form>
  );
}
