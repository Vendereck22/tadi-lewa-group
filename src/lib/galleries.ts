import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import type { Gallery } from "@/generated/prisma/enums";
import { entrepreneurSectors, type GalleryPhoto } from "@/lib/data/galleries";
import { prisma } from "@/lib/db";

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const GALLERIES_TAG = "galleries";

const ONE_HOUR = 60 * 60;

export const galleryOrder = [{ order: "asc" }, { createdAt: "asc" }] satisfies Prisma.GalleryItemOrderByWithRelationInput[];

/** Photos visibles d'une galerie, dans l'ordre choisi dans l'admin */
export const getGallery = unstable_cache(
  async (gallery: Gallery, locale: string): Promise<GalleryPhoto[]> => {
    const rows = await prisma.galleryItem.findMany({
      where: { gallery, published: true },
      orderBy: galleryOrder,
      include: { media: true },
    });
    const english = locale === "en";
    return rows.map(({ media, ...row }) => {
      const title = row.personName ?? row.brand ?? (english ? row.titleEn : row.titleFr) ?? "";
      return {
        id: row.id,
        src: media.src,
        width: media.width ?? 1600,
        height: media.height ?? 1200,
        alt: (english ? media.altEn : media.altFr) || title,
        position: row.position,
        title,
        subtitle: (english ? row.subtitleEn : row.subtitleFr) ?? "",
        sector: entrepreneurSectors.find((sector) => sector === row.sector) ?? null,
      };
    });
  },
  ["galleries"],
  { tags: [GALLERIES_TAG], revalidate: ONE_HOUR },
);
