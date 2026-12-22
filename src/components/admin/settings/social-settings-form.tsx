"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormFooter } from "@/components/admin/form/form-footer";
import { TextField } from "@/components/admin/form/text-field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { isNetworkPage, socialFormSchema, socialNetworkInfo, type SocialFormValues } from "@/lib/admin/settings";
import { socialNetworks } from "@/lib/data/settings";

type Props = {
  values: SocialFormValues;
  onSave: (values: SocialFormValues) => Promise<AdminActionResult>;
};

export function SocialSettingsForm({ values, onSave }: Props) {
  const { control, handleSubmit, formState } = useForm<SocialFormValues>({
    resolver: zodResolver(socialFormSchema),
    defaultValues: values,
  });

  async function onSubmit(next: SocialFormValues) {
    const result = await onSave(next);
    if (result.ok) toast.success("Réseaux sociaux enregistrés", { description: "Le site est à jour." });
    else toast.error(result.error);
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit, () => toast.error("Certains champs sont à corriger"))}
      className="flex flex-col gap-6"
    >
      <Card className="max-w-3xl gap-5">
        <CardHeader>
          <CardTitle className="font-heading text-lg">Vos pages</CardTitle>
          <CardDescription>Bas de chaque page. Un réseau sans lien n&apos;est pas affiché.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {socialNetworks.map((network) => {
            const { label, example } = socialNetworkInfo[network];
            const saved = values[network];
            return (
              <TextField
                key={network}
                control={control}
                name={network}
                label={label}
                type="url"
                placeholder={example}
                description={
                  saved && !isNetworkPage(network, saved)
                    ? `Ce lien mène à l'accueil de ${label} : mettez celui de votre page, ou videz le champ.`
                    : network === "facebook"
                      ? "Sert aussi à la page Contact et aux actualités sans lien."
                      : undefined
                }
              />
            );
          })}
        </CardContent>
      </Card>
      <FormFooter submitLabel="Enregistrer" submitting={formState.isSubmitting} />
    </form>
  );
}
