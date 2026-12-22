import "server-only";
import { unstable_cache } from "next/cache";
import type { NewsCategory as DbNewsCategory } from "@/generated/prisma/enums";
import type { NewsCategory, NewsItem } from "@/lib/data/news";
import { prisma } from "@/lib/db";
import { getSocialLinks, SETTINGS_TAG } from "@/lib/settings";

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const NEWS_TAG = "news";

const ONE_HOUR = 60 * 60;

export function fromDbCategory(category: DbNewsCategory): NewsCategory {
  return category === "projet_a_venir" ? "projet-a-venir" : category;
}

/** Actualités publiées, de la plus récente à la plus ancienne ; sans date à la fin. */
export const getPublishedNews = unstable_cache(
  async (locale: string): Promise<NewsItem[]> => {
    const [rows, { facebook }] = await Promise.all([
      prisma.news.findMany({
        where: { status: "PUBLIE" },
        orderBy: [{ date: { sort: "desc", nulls: "last" } }, { createdAt: "desc" }],
        include: { image: true },
      }),
      getSocialLinks(),
    ]);
    const english = locale === "en";

    return rows.map((row) => ({
      id: row.id,
      title: english ? row.titleEn : row.titleFr,
      excerpt: english ? row.excerptEn : row.excerptFr,
      date: row.date?.toISOString().slice(0, 10) ?? null,
      category: fromDbCategory(row.category),
      image: row.image && { src: row.image.src, alt: english ? row.image.altEn : row.image.altFr },
      href: row.facebookUrl || facebook,
      featured: row.featured,
    }));
  },
  ["published-news"],
  { tags: [NEWS_TAG, SETTINGS_TAG], revalidate: ONE_HOUR },
);
