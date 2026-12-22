import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { galleries } from "@/lib/admin/galleries";
import type { InboxFilters, InboxPage } from "@/lib/admin/inbox";
import type { MediaItem, MediaKind, MediaTexts, PhotoOption } from "@/lib/admin/media";
import { pageOf } from "@/lib/admin/page-photos";
import { deleteUpload, LOGO_FOLDER, readUpload, UPLOAD_FOLDER } from "@/lib/cloudinary";
import { describeDbError, prisma } from "@/lib/db";
import { normalize } from "@/lib/utils";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

const PAGE_SIZE = 24;

const dayFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Kinshasa" });

const withUsage = {
  news: { select: { titleFr: true } },
  partners: { select: { name: true } },
  galleryItems: { select: { gallery: true } },
  teamMembers: { select: { name: true } },
  pagePhotos: { select: { key: true } },
} satisfies Prisma.MediaInclude;

type MediaRow = Prisma.MediaGetPayload<{ include: typeof withUsage }>;

const nothing = { none: {} };
const unused = {
  news: nothing,
  partners: nothing,
  darkPartners: nothing,
  galleryItems: nothing,
  teamMembers: nothing,
  pagePhotos: nothing,
} satisfies Prisma.MediaWhereInput;

function toMediaItem(row: MediaRow): MediaItem {
  const uploaded = row.provider === "CLOUDINARY";
  const isLogo = row.folder === LOGO_FOLDER || row.folder?.startsWith("Partenaires");
  const details = [
    row.width && row.height ? `${row.width} × ${row.height} px` : "",
    uploaded ? `ajoutée le ${dayFormat.format(row.createdAt)}` : "",
  ];
  return {
    id: uploaded && !isLogo ? row.id : undefined,
    src: row.src,
    kind: isLogo ? "LOGOS" : uploaded ? "AJOUTEES" : "SITE",
    altFr: row.altFr,
    altEn: row.altEn,
    details: details.filter(Boolean).join(" · "),
    usage: [
      ...row.news.map((news) => `Actualité « ${news.titleFr} »`),
      ...row.partners.map((partner) => `Partenaire ${partner.name}`),
      ...new Set(row.galleryItems.map((item) => `Galerie ${galleries[item.gallery].label}`)),
      ...row.teamMembers.map((member) => `Équipe : ${member.name}`),
      ...new Set(row.pagePhotos.map(({ key }) => `Page ${pageOf(key) ?? "du site"}`)),
    ],
  };
}

/** Toutes les images : les dernières ajoutées d'abord, puis celles du site et les logos. */
async function getAllMedia(): Promise<MediaItem[]> {
  const rows = await prisma.media.findMany({
    // Les versions pour le mode sombre font double emploi avec le logo clair
    where: { darkPartners: nothing },
    include: withUsage,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
  const order: MediaKind[] = ["AJOUTEES", "SITE", "LOGOS"];
  return rows.map(toMediaItem).sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}

export async function getMediaPage(filters: InboxFilters<MediaKind>): Promise<InboxPage<MediaItem, MediaKind>> {
  const all = await getAllMedia();
  const counts: Partial<Record<MediaKind, number>> = {};
  for (const item of all) counts[item.kind] = (counts[item.kind] ?? 0) + 1;

  const search = normalize(filters.query);
  const found = all.filter(
    (item) =>
      (!filters.status || item.kind === filters.status) &&
      normalize([item.altFr, item.altEn, ...item.usage].join(" ")).includes(search),
  );
  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  return {
    items: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: found.length,
    page,
    pageCount,
    counts,
  };
}

/** Photos proposées dans les sélecteurs d'image (sans les logos) */
export async function getPhotoOptions(): Promise<PhotoOption[]> {
  const all = await getAllMedia();
  return all.filter((item) => item.kind !== "LOGOS").map((item) => ({ src: item.src, alt: item.altFr }));
}

/** Fiche de la photo en base */
export async function findMediaId(src: string) {
  const media = await prisma.media.findUnique({ where: { src }, select: { id: true } });
  if (!media) throw new Error("Photo inconnue");
  return media.id;
}

/** Enregistre une photo envoyée sur Cloudinary et renvoie son adresse. */
export async function addPhoto(publicId: string) {
  const { src, width, height } = await readUpload(publicId);
  await prisma.media.upsert({
    where: { src },
    update: {},
    create: { provider: "CLOUDINARY", src, width, height, folder: UPLOAD_FOLDER },
  });
  return src;
}

export async function updatePhotoTexts(id: string, texts: MediaTexts) {
  return (await prisma.media.updateMany({ where: { id, provider: "CLOUDINARY" }, data: texts })).count > 0;
}

/** Supprime une photo ajoutée dans l'admin, seulement si rien ne l'utilise. */
export async function removePhoto(id: string) {
  const photo = await prisma.media.findUnique({ where: { id }, select: { src: true } });
  if (!photo) return false;

  const { count } = await prisma.media.deleteMany({ where: { id, provider: "CLOUDINARY", ...unused } });
  if (count === 0) return { error: "Cette photo est utilisée sur le site : remplacez-la d'abord." };

  // La photo n'est plus proposée : un échec ici laisse seulement un fichier inutile sur Cloudinary.
  await deleteUpload(photo.src).catch(() => console.error("[admin] fichier Cloudinary non supprimé"));
  return true;
}

/** Retire de la médiathèque des images remplacées, sauf celles qui servent encore. N'échoue jamais : c'est du ménage. */
export async function discardUnused(ids: (string | null)[]) {
  try {
    const where = { id: { in: ids.filter((id) => id !== null) }, ...unused };
    const rows = await prisma.media.findMany({ where, select: { id: true, src: true, provider: true } });
    for (const { id, src, provider } of rows) {
      const { count } = await prisma.media.deleteMany({ where: { id, ...unused } });
      if (count > 0 && provider === "CLOUDINARY") await deleteUpload(src);
    }
  } catch (error) {
    console.error("[admin] anciennes images non supprimées :", describeDbError(error));
  }
}
