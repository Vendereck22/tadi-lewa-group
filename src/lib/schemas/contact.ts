import { z } from "zod";

// Valeurs stables envoyées par les formulaires ; libellés traduits : « form.subjects.<valeur> »
export const contactSubjects = [
  "rendez-vous",
  "accompagnement",
  "solution-entreprise",
  "partenariat",
  "formation",
  "voyage",
  "autre",
] as const;

// Demandé aux partenaires à la place de l'objet ; mêmes libellés « form.subjects.<valeur> »
export const partnershipTypes = ["sponsor", "institution", "media", "fournisseur", "autre"] as const;

// Rubriques du formulaire de contact ; libellés traduits : « form.profiles.<valeur> ».
// Chacune a sa section dans l'administration (src/lib/admin/registrations.ts).
export const contactProfiles = ["exposant", "partenaire", "autre"] as const;

export type ContactProfile = (typeof contactProfiles)[number];

// Champ piège (honeypot) : caché aux visiteurs, seuls les robots le remplissent.
// Les actions serveur ignorent alors l'envoi sans le dire (voir src/lib/actions).
const honeypot = z.string().optional();

// Messages d'erreur = clés de traduction (« form.errors.<clé> »). Longueurs plafonnées.
const commonFields = {
  email: z.email("emailInvalid").max(254, "emailInvalid"),
  message: z.string().trim().min(10, "messageTooShort").max(5000, "messageTooLong"),
  website: honeypot,
};

/** Chiffres, espaces et signes habituels d'un numéro (« +243 89 026 7003 ») */
export const phonePattern = /^\+?[\d\s().-]+$/;
export const phoneLength = { min: 9, max: 20 };

const phone = z
  .string()
  .trim()
  .min(phoneLength.min, "phoneTooShort")
  .max(phoneLength.max, "phoneInvalid")
  .regex(phonePattern, "phoneInvalid");

const personFields = {
  nom: z.string().trim().min(2, "nameRequired").max(100, "nameTooLong"),
  telephone: phone,
};

const subject = z.enum(contactSubjects, "subjectRequired");
const company = (required: string) => z.string().trim().min(2, required).max(100, "companyTooLong");

export const exhibitorNameMax = 50;
const namePart = z.string().trim().max(exhibitorNameMax, "namePartTooLong");

const exhibitorSchema = z.object({
  profil: z.literal("exposant"),
  nom: namePart.min(2, "nameRequired"),
  // Facultatif : un exposant étranger n'en a pas toujours
  postnom: namePart,
  prenom: namePart.min(2, "firstNameRequired"),
  telephone: phone,
  entreprise: company("companyRequired"),
  objet: subject,
  ...commonFields,
});

const partnerSchema = z.object({
  profil: z.literal("partenaire"),
  entreprise: company("organizationRequired"),
  ...personFields,
  partenariat: z.enum(partnershipTypes, "partnershipRequired"),
  ...commonFields,
});

const visitorSchema = z.object({
  profil: z.literal("autre"),
  ...personFields,
  date: z.date().optional(),
  objet: subject,
  ...commonFields,
});

// Chaque rubrique a ses champs : ceux des autres, restés remplis mais cachés, sont ignorés.
export const contactSchema = z.discriminatedUnion(
  "profil",
  [exhibitorSchema, partnerSchema, visitorSchema],
  "profileRequired",
);

export type ContactValues = z.infer<typeof contactSchema>;

// Envoi au serveur : le jour choisi part en AAAA-MM-JJ. Un objet Date serait converti en UTC
// et reculerait d'un jour (minuit à Kinshasa = 23 h la veille en UTC).
export const appointmentSchema = z.discriminatedUnion("profil", [
  exhibitorSchema,
  partnerSchema,
  visitorSchema.extend({ date: z.iso.date().optional() }),
]);

export type AppointmentValues = z.infer<typeof appointmentSchema>;

export const quickContactSchema = z.object({ ...personFields, objet: subject, ...commonFields });

export type QuickContactValues = z.infer<typeof quickContactSchema>;

export const newsletterSchema = z.object({
  email: z.email("emailInvalid").max(254, "emailInvalid"),
  website: honeypot,
});

export type NewsletterValues = z.infer<typeof newsletterSchema>;
