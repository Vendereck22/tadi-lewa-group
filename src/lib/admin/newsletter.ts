import { z } from "zod";
import type { CampaignAudience, SubscriberStatus } from "@/generated/prisma/enums";
import { readInboxFilters, type InboxFilters, type SearchParams } from "@/lib/admin/inbox";
import { registrationSections } from "@/lib/admin/registrations";

export const newsletterPath = "/admin/newsletter";

/** À qui un message peut être envoyé : chaque public a sa liste à cocher et son historique */
export const audiences: Record<
  CampaignAudience,
  {
    word: string;
    label: string;
    listPath: string;
    campaignsPath: string;
    description: string;
    emptyText: string;
    /** « Envoyer » suffit, avec quelques secondes pour annuler ; sinon une confirmation est demandée */
    oneClick: boolean;
  }
> = {
  ABONNES: {
    word: "abonné",
    label: "Abonnés",
    listPath: newsletterPath,
    campaignsPath: `${newsletterPath}/envois`,
    description: "Messages envoyés aux abonnés de la newsletter.",
    emptyText: "Cochez des abonnés dans la liste, puis cliquez sur « Écrire un message ».",
    oneClick: false,
  },
  EXPOSANTS: {
    word: "exposant",
    label: "Exposants",
    listPath: registrationSections.exposant.path,
    campaignsPath: `${registrationSections.exposant.path}/messages`,
    description: "Messages envoyés aux exposants inscrits.",
    emptyText: "Cochez des exposants dans la liste, puis cliquez sur « Écrire un message ».",
    oneClick: true,
  },
};

export const campaignHref = (audience: CampaignAudience, id: string) => `${audiences[audience].campaignsPath}/${id}`;

export const subscriberStatusLabels: Record<SubscriberStatus, string> = {
  ACTIF: "Inscrit",
  DESINSCRIT: "Désinscrit",
};

export type SubscriberItem = {
  id: string;
  email: string;
  status: SubscriberStatus;
  language: string;
  subscribedAt: string;
};

// Filtres : ?langue=en&periode=30, en plus du statut et de la recherche

export const languageFilter = {
  name: "langue",
  label: "Langue",
  options: { fr: "Français", en: "Anglais" },
} as const;

export const periodFilter = {
  name: "periode",
  label: "Date d'inscription",
  options: { "7": "7 derniers jours", "30": "30 derniers jours", "365": "12 derniers mois" },
} as const;

export type SubscriberFilters = InboxFilters<SubscriberStatus>;

export function readSubscriberFilters(params: SearchParams): SubscriberFilters {
  const extra: Record<string, string> = {};
  for (const { name, options } of [languageFilter, periodFilter]) {
    const value = params[name];
    if (typeof value === "string" && Object.hasOwn(options, value)) extra[name] = value;
  }
  return { ...readInboxFilters(params, subscriberStatusLabels), extra };
}

// Message

export const messageLimits = { subject: 120, body: 10_000 };
/** Destinataires d'un même envoi */
export const MAX_RECIPIENTS = 10_000;

export const newsletterMessageSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "Écrivez un objet.")
    .max(messageLimits.subject, `${messageLimits.subject} caractères maximum.`),
  body: z
    .string()
    .trim()
    .min(10, "Écrivez votre message.")
    .max(messageLimits.body, `${messageLimits.body} caractères maximum.`),
});

export type NewsletterMessageValues = z.infer<typeof newsletterMessageSchema>;

// Envoi

export type CampaignProgress = { sent: number; failed: number; pending: number };

/** `error` : l'envoi s'est arrêté avant la fin ; il pourra reprendre où il en était. */
export type BatchResult = { ok: true; progress: CampaignProgress; error?: string } | { ok: false; error: string };

export type CampaignItem = CampaignProgress & {
  id: string;
  audience: CampaignAudience;
  subject: string;
  sentBy: string;
  sentAt: string;
};

export type CampaignDetails = CampaignItem & {
  body: string;
  /** Échecs que « Réessayer » peut reprendre (la personne est toujours inscrite) */
  retryable: number;
  failures: { id: string; email: string; reason: string }[];
};
