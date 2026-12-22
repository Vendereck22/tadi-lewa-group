import "server-only";
import type { NewsCategory as DbNewsCategory } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { findMediaId } from "@/lib/admin/media-data";
import { slugify, type AdminNews, type NewsFormValues, type NewsStatus } from "@/lib/admin/news";
import type { NewsCategory } from "@/lib/data/news";
import { prisma } from "@/lib/db";
import { fromDbCategory } from "@/lib/news";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

const toDbCategory: Record<NewsCategory, DbNewsCategory> = {
  evenement: "evenement",
  formation: "formation",
  "projet-a-venir": "projet_a_venir",
  archives: "archives",
};

const toDbStatus = { publie: "PUBLIE", brouillon: "BROUILLON" } as const satisfies Record<NewsStatus, string>;

const withImage = { image: { select: { src: true } } } satisfies Prisma.NewsInclude;

function toAdminNews(row: Prisma.NewsGetPayload<{ include: typeof withImage }>): AdminNews {
  return {
    id: row.id,
    titleFr: row.titleFr,
    titleEn: row.titleEn,
    excerptFr: row.excerptFr,
    excerptEn: row.excerptEn,
    category: fromDbCategory(row.category),
    date: row.date?.toISOString().slice(0, 10) ?? null,
    image: row.image?.src ?? "",
    facebookUrl: row.facebookUrl,
    featured: row.featured,
    status: row.status === "PUBLIE" ? "publie" : "brouillon",
  };
}

export async function getAdminNews() {
  const rows = await prisma.news.findMany({ orderBy: { createdAt: "desc" }, include: withImage });
  return rows.map(toAdminNews);
}

export async function getAdminNewsItem(id: string) {
  const row = await prisma.news.findUnique({ where: { id }, include: withImage });
  return row && toAdminNews(row);
}

/** Identifiant lisible libre : « titre », « titre-2 »… */
async function freeSlug(tx: Prisma.TransactionClient, title: string) {
  const base = slugify(title) || "actualite";
  const rows = await tx.news.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } });
  const taken = new Set(rows.map((row) => row.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/**
 * À lancer après chaque modification. Le site n'affiche qu'une actualité à la une : la dernière
 * choisie remplace la précédente, mais seulement une fois publiée.
 */
async function afterChange(tx: Prisma.TransactionClient, id: string) {
  const row = await tx.news.findUniqueOrThrow({ where: { id } });
  if (row.status !== "PUBLIE") return;
  if (!row.publishedAt) await tx.news.update({ where: { id }, data: { publishedAt: new Date() } });
  if (row.featured) {
    await tx.news.updateMany({ where: { featured: true, id: { not: id } }, data: { featured: false } });
  }
}

async function toDbValues(values: NewsFormValues) {
  const { image, category, status, date, ...texts } = values;
  return {
    ...texts,
    imageId: await findMediaId(image),
    category: toDbCategory[category],
    status: toDbStatus[status],
    date: date ? new Date(`${date}T00:00:00Z`) : null,
  };
}

export async function createNews(values: NewsFormValues) {
  const data = await toDbValues(values);
  await prisma.$transaction(async (tx) => {
    const { id } = await tx.news.create({ data: { ...data, slug: await freeSlug(tx, values.titleFr) } });
    await afterChange(tx, id);
  });
  return true;
}

/** Modifie l'actualité ; false si elle n'existe plus. */
function change(id: string, data: Prisma.NewsUncheckedUpdateManyInput) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.news.updateMany({ where: { id }, data });
    if (count === 0) return false;
    await afterChange(tx, id);
    return true;
  });
}

export async function updateNews(id: string, values: NewsFormValues) {
  return change(id, await toDbValues(values));
}

export async function updateNewsStatus(id: string, status: NewsStatus) {
  return change(id, { status: toDbStatus[status] });
}

export async function updateNewsFeatured(id: string, featured: boolean) {
  return change(id, { featured });
}

export async function removeNews(id: string) {
  return (await prisma.news.deleteMany({ where: { id } })).count > 0;
}
