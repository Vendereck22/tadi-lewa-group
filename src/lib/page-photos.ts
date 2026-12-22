import "server-only";
import { unstable_cache } from "next/cache";
import {
  defaultPagePhotos,
  defaultPosition,
  pagePhotoKeys,
  type PagePhoto,
  type PagePhotoKey,
} from "@/lib/data/page-photos";
import { prisma } from "@/lib/db";

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const PAGE_PHOTOS_TAG = "page-photos";

const ONE_HOUR = 60 * 60;

/** Photos des emplacements fixes du site */
export const getPagePhotos = unstable_cache(
  async (locale: string): Promise<Record<PagePhotoKey, PagePhoto>> => {
    const rows = await prisma.pagePhoto.findMany({ include: { media: true } });
    const photos = pagePhotoKeys.map((key): [PagePhotoKey, PagePhoto] => {
      const row = rows.find((entry) => entry.key === key);
      if (!row) return [key, { src: defaultPagePhotos[key], alt: "", position: defaultPosition(key) }];
      const alt = locale === "en" ? row.media.altEn : row.media.altFr;
      return [key, { src: row.media.src, alt, position: row.position }];
    });
    return Object.fromEntries(photos) as Record<PagePhotoKey, PagePhoto>;
  },
  ["page-photos"],
  { tags: [PAGE_PHOTOS_TAG], revalidate: ONE_HOUR },
);
