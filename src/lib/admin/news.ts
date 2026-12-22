import { z } from "zod";
import { newsCategories, type NewsCategory } from "@/lib/data/news";

export const newsStatuses = ["publie", "brouillon"] as const;
export type NewsStatus = (typeof newsStatuses)[number];

export type AdminNews = {
  id: string;
  titleFr: string;
  titleEn: string;
  excerptFr: string;
  excerptEn: string;
  category: NewsCategory;
  /** Date ISO (AAAA-MM-JJ), ou null si elle n'est pas encore connue */
  date: string | null;
  /** Adresse de la photo (médiathèque) */
  image: string;
  /** Vide : page Facebook du groupe */
  facebookUrl: string;
  featured: boolean;
  status: NewsStatus;
};

export const newsCategoryLabels: Record<NewsCategory, string> = {
  evenement: "Événement",
  formation: "Formation",
  "projet-a-venir": "Projet à venir",
  archives: "Archives",
};

export const newsStatusLabels: Record<NewsStatus, string> = {
  publie: "Publiée",
  brouillon: "Brouillon",
};

export const newsFormSchema = z.object({
  titleFr: z.string().trim().min(3, "Titre trop court (3 caractères minimum)").max(120, "120 caractères maximum"),
  titleEn: z.string().trim().min(3, "Titre trop court (3 caractères minimum)").max(120, "120 caractères maximum"),
  excerptFr: z.string().trim().min(10, "Résumé trop court (10 caractères minimum)").max(280, "280 caractères maximum"),
  excerptEn: z.string().trim().min(10, "Résumé trop court (10 caractères minimum)").max(280, "280 caractères maximum"),
  category: z.enum(newsCategories, "Choisissez une catégorie"),
  date: z.iso.date().nullable(),
  image: z.string().min(1, "Choisissez une image"),
  // Seulement un lien https vers Facebook (z.url() seul accepterait aussi « javascript:… »)
  facebookUrl: z.literal("").or(
    z.url({
      protocol: /^https$/,
      hostname: /^(?:[\w-]+\.)*(?:facebook\.com|fb\.com|fb\.watch)$/,
      error: "Lien Facebook invalide (ex. https://www.facebook.com/…)",
    }),
  ),
  featured: z.boolean(),
  status: z.enum(newsStatuses),
});

export type NewsFormValues = z.infer<typeof newsFormSchema>;

/** Identifiant lisible tiré du titre (« MADE IN CONGO – 2e édition » → « made-in-congo-2e-edition ») */
export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Date ISO → « 27 janv. 2026 » */
export function formatAdminDate(date: string | null) {
  if (!date) return "Date à définir";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
