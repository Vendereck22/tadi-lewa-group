import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import type { Gallery } from "@/generated/prisma/enums";
import { galleries, galleryNames, type AdminGalleryPhoto, type GalleryFormValues } from "@/lib/admin/galleries";
import { findMediaId } from "@/lib/admin/media-data";
import type { MoveDirection } from "@/lib/admin/ordering";
import { moveRow } from "@/lib/admin/ordering-data";
import { entrepreneurSectors } from "@/lib/data/galleries";
import { prisma } from "@/lib/db";
import { galleryOrder } from "@/lib/galleries";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

const withPhoto = { media: { select: { src: true, altFr: true } } } satisfies Prisma.GalleryItemInclude;

function toAdminPhoto(row: Prisma.GalleryItemGetPayload<{ include: typeof withPhoto }>): AdminGalleryPhoto {
  return {
    id: row.id,
    gallery: row.gallery,
    name: row.personName ?? row.brand ?? row.titleFr ?? "Panéliste",
    photo: row.media.src,
    alt: row.media.altFr,
    position: row.position,
    titleFr: row.titleFr ?? "",
    titleEn: row.titleEn ?? "",
    subtitleFr: row.subtitleFr ?? "",
    subtitleEn: row.subtitleEn ?? "",
    sector: entrepreneurSectors.find((sector) => sector === row.sector) ?? entrepreneurSectors[0],
    brand: row.brand ?? "",
    personName: row.personName ?? "",
    published: row.published,
  };
}

export async function getAdminGallery(gallery: Gallery) {
  const rows = await prisma.galleryItem.findMany({ where: { gallery }, orderBy: galleryOrder, include: withPhoto });
  return rows.map(toAdminPhoto);
}

export async function getGalleryCounts(): Promise<Record<Gallery, number>> {
  const groups = await prisma.galleryItem.groupBy({ by: ["gallery"], _count: true });
  const count = (name: Gallery) => groups.find((group) => group.gallery === name)?._count ?? 0;
  return Object.fromEntries(galleryNames.map((name) => [name, count(name)])) as Record<Gallery, number>;
}

export async function getAdminGalleryPhoto(id: string) {
  const row = await prisma.galleryItem.findUnique({ where: { id }, include: withPhoto });
  return row && toAdminPhoto(row);
}

/** Ne garde que les champs affichés par la galerie. */
function toDbValues(values: GalleryFormValues) {
  const { gallery, position, published } = values;
  const hasTitle = Boolean(galleries[gallery].title);
  return {
    position,
    published,
    titleFr: hasTitle ? values.titleFr : null,
    titleEn: hasTitle ? values.titleEn : null,
    subtitleFr: values.subtitleFr || null,
    subtitleEn: values.subtitleEn || null,
    sector: gallery === "ENTREPRENEURS" ? values.sector : null,
    brand: (gallery === "ENTREPRENEURS" && values.brand) || null,
    personName: (gallery === "PANELISTES" && values.personName) || null,
  };
}

const alreadyThere = { error: "Cette photo est déjà dans cette galerie." };

export async function createGalleryPhoto(values: GalleryFormValues) {
  const { gallery } = values;
  const mediaId = await findMediaId(values.photo);
  if (await prisma.galleryItem.count({ where: { gallery, mediaId } })) return alreadyThere;

  const last = await prisma.galleryItem.aggregate({ where: { gallery }, _max: { order: true } });
  const order = (last._max.order ?? -1) + 1;
  await prisma.galleryItem.create({ data: { ...toDbValues(values), gallery, key: randomUUID(), mediaId, order } });
  return true;
}

export async function updateGalleryPhoto(id: string, values: GalleryFormValues) {
  const { gallery } = values;
  const mediaId = await findMediaId(values.photo);
  if (await prisma.galleryItem.count({ where: { gallery, mediaId, id: { not: id } } })) return alreadyThere;
  // Une photo ne change pas de galerie : les textes demandés ne sont pas les mêmes
  const { count } = await prisma.galleryItem.updateMany({ where: { id, gallery }, data: { ...toDbValues(values), mediaId } });
  return count > 0;
}

export async function updateGalleryPhotoVisibility(id: string, published: boolean) {
  return (await prisma.galleryItem.updateMany({ where: { id }, data: { published } })).count > 0;
}

export async function reorderGalleryPhoto(id: string, direction: MoveDirection) {
  const item = await prisma.galleryItem.findUnique({ where: { id }, select: { gallery: true } });
  if (!item) return false;
  const rows = await prisma.galleryItem.findMany({
    where: { gallery: item.gallery },
    orderBy: galleryOrder,
    select: { id: true },
  });
  return moveRow("galleries", rows, id, direction);
}

/** Retire la photo de la galerie ; elle reste dans la médiathèque. */
export async function removeGalleryPhoto(id: string) {
  return (await prisma.galleryItem.deleteMany({ where: { id } })).count > 0;
}
