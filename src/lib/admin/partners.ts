import { z } from "zod";

export type AdminPartner = Omit<PartnerFormValues, "newLogo"> & {
  id: string;
  logo: string;
  /** Vide : le même logo dans les deux modes */
  logoDark: string;
};

/** Façons d'afficher un logo envoyé dans l'admin */
export const logoStyles = ["adapte", "detoure", "original"] as const;
export type LogoStyle = (typeof logoStyles)[number];

/** Fond du fichier envoyé : déjà transparent, clair (il peut être retiré), foncé ou coloré */
export type LogoBackdrop = "aucun" | "clair" | "plein";

export const logoStyleTexts: Record<LogoStyle, { label: string; hint: string }> = {
  adapte: { label: "Adapté aux deux modes", hint: "Sans fond clair. Les couleurs foncées sont éclaircies en mode sombre." },
  detoure: { label: "Sans fond", hint: "Fond clair retiré, mêmes couleurs dans les deux modes." },
  original: { label: "Tel quel", hint: "L'image envoyée, sans retouche." },
};

/** Aperçu de chaque affichage possible, en images intégrées (data:) */
export type LogoPreview = {
  backdrop: LogoBackdrop;
  versions: Partial<Record<LogoStyle, { light: string; dark: string }>>;
};
export type LogoPreviewResult = { ok: true; preview: LogoPreview } | { ok: false; error: string };

export const partnerLimits = { name: 80, website: 300 };

/** Couleur proposée pour écrire le nom à côté du logo : le bleu du site */
export const defaultNameColor = "#0a2a66";

export const partnerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Indiquez le nom (2 caractères minimum)")
    .max(partnerLimits.name, `${partnerLimits.name} caractères maximum`),
  website: z.literal("").or(
    z
      .url({ protocol: /^https?$/, hostname: z.regexes.domain, error: "Lien invalide (ex. https://www.exemple.com)" })
      .max(partnerLimits.website, `${partnerLimits.website} caractères maximum`),
  ),
  /** Couleur du nom écrit à côté du logo ; vide : le logo seul */
  nameColor: z.literal("").or(z.string().regex(/^#[0-9a-f]{6}$/i, "Couleur invalide")),
  published: z.boolean(),
  /** Logo qui vient d'être envoyé ; null : on garde le logo actuel */
  newLogo: z.object({ src: z.string().min(1).max(500), style: z.enum(logoStyles) }).nullable(),
});

export type PartnerFormValues = z.infer<typeof partnerFormSchema>;

/** Nouveau partenaire : le logo est obligatoire */
export const newPartnerSchema = partnerFormSchema.refine((values) => values.newLogo !== null, {
  path: ["newLogo"],
  message: "Ajoutez le logo du partenaire",
});
