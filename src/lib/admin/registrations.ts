import { z } from "zod";
import { exhibitorNameMax, phoneLength, phonePattern, type ContactProfile } from "@/lib/schemas/contact";

/** Sections « Inscriptions » de l'admin : une par rubrique du formulaire de contact */
export const registrationSections: Record<
  ContactProfile,
  { path: string; label: string; activity: string; searchLabel: string; emptyTitle: string; emptyText: string }
> = {
  exposant: {
    path: "/admin/inscriptions/exposants",
    label: "Exposant",
    activity: "Inscription exposant",
    searchLabel: "Rechercher un exposant",
    emptyTitle: "Aucun exposant",
    emptyText: "Les personnes qui choisissent « Exposant » dans le formulaire de contact apparaîtront ici.",
  },
  partenaire: {
    path: "/admin/inscriptions/partenaires",
    label: "Partenaire",
    activity: "Inscription partenaire",
    searchLabel: "Rechercher un partenaire",
    emptyTitle: "Aucun partenaire inscrit",
    emptyText: "Les personnes qui choisissent « Partenaire » dans le formulaire de contact apparaîtront ici.",
  },
  autre: {
    path: "/admin/inscriptions/autres",
    label: "Autre",
    activity: "Autre inscription",
    searchLabel: "Rechercher une inscription",
    emptyTitle: "Aucune autre inscription",
    emptyText: "Les personnes qui choisissent « Autre » dans le formulaire de contact apparaîtront ici.",
  },
};

/** Rubrique d'une adresse (« exposants » → exposant), ou undefined si elle n'existe pas */
export function findRegistrationProfile(slug: string) {
  return (Object.keys(registrationSections) as ContactProfile[]).find((profile) =>
    registrationSections[profile].path.endsWith(`/${slug}`),
  );
}

/** Rubrique d'une ligne de la base : une valeur inconnue est rangée dans « Autre » plutôt que perdue */
export function toContactProfile(value: string): ContactProfile {
  return value === "exposant" || value === "partenaire" ? value : "autre";
}

// Fiche d'un exposant, modifiable dans l'admin. Le nom réunit le nom, le post-nom et le prénom du
// formulaire de contact, séparés par une espace.
export const exhibitorLimits = { name: 3 * exhibitorNameMax + 2, company: 100, email: 254, phone: phoneLength.max };

const upTo = (max: number) => z.string().trim().max(max, `${max} caractères maximum`);

export const exhibitorSchema = z.object({
  name: upTo(exhibitorLimits.name).min(2, "Indiquez le nom"),
  company: upTo(exhibitorLimits.company),
  email: z.string().trim().pipe(z.email("Adresse email invalide")).pipe(upTo(exhibitorLimits.email)),
  // Peut rester vide : les premiers exposants se sont inscrits sans numéro
  phone: upTo(exhibitorLimits.phone).refine(
    (value) => value === "" || (value.length >= phoneLength.min && phonePattern.test(value)),
    "Numéro invalide, par exemple +243 89 026 7003",
  ),
});

export type ExhibitorValues = z.infer<typeof exhibitorSchema>;
