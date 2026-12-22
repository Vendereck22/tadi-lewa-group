// Libellés traduits : clé « news.categories.<catégorie> »
export const newsCategories = ["evenement", "formation", "projet-a-venir", "archives"] as const;

export type NewsCategory = (typeof newsCategories)[number];

/** Actualité publiée, dans la langue de la page (lecture en base : src/lib/news.ts) */
export type NewsItem = {
  id: string;
  title: string;
  excerpt: string;
  /** Date ISO (AAAA-MM-JJ), ou null si elle n'est pas encore connue */
  date: string | null;
  category: NewsCategory;
  image: { src: string; alt: string } | null;
  /** Publication Facebook ; à défaut, la page Facebook du groupe */
  href: string | null;
  featured: boolean;
};

// Date courte dans la langue de la page (« 27 janv. 2026 » / « Jan 27, 2026 »)
export function formatShortDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}
