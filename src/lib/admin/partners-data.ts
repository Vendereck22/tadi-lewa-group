import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { renderLogo } from "@/lib/admin/logo";
import { discardUnused } from "@/lib/admin/media-data";
import type { MoveDirection } from "@/lib/admin/ordering";
import { moveRow } from "@/lib/admin/ordering-data";
import type { AdminPartner, LogoPreview, LogoStyle, PartnerFormValues } from "@/lib/admin/partners";
import { deleteUpload, LOGO_FOLDER, uploadLogo } from "@/lib/cloudinary";
import { prisma } from "@/lib/db";
import { partnerOrder } from "@/lib/partners";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

const withLogos = {
  logo: { select: { src: true } },
  logoDark: { select: { src: true } },
} satisfies Prisma.PartnerInclude;

function toAdminPartner(row: Prisma.PartnerGetPayload<{ include: typeof withLogos }>): AdminPartner {
  return {
    id: row.id,
    name: row.name,
    website: row.website ?? "",
    nameColor: row.nameColor ?? "",
    published: row.published,
    logo: row.logo.src,
    logoDark: row.logoDark?.src ?? "",
  };
}

export async function getAdminPartners() {
  const rows = await prisma.partner.findMany({ orderBy: partnerOrder, include: withLogos });
  return rows.map(toAdminPartner);
}

export async function getAdminPartner(id: string) {
  const row = await prisma.partner.findUnique({ where: { id }, include: withLogos });
  return row && toAdminPartner(row);
}

/** Télécharge un fichier envoyé dans l'admin ; null si l'adresse n'est pas celle d'une photo de la médiathèque. */
async function readUploadedLogo(src: string) {
  const photo = await prisma.media.findUnique({ where: { src }, select: { id: true, provider: true } });
  if (photo?.provider !== "CLOUDINARY") return null;
  const response = await fetch(src, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error("Logo illisible sur Cloudinary");
  return { id: photo.id, file: Buffer.from(await response.arrayBuffer()) };
}

export async function getLogoPreview(src: string): Promise<LogoPreview | null> {
  const upload = await readUploadedLogo(src);
  if (!upload) return null;
  const { backdrop, versions } = await renderLogo(upload.file);
  const toUrl = (file: Buffer) => `data:image/webp;base64,${file.toString("base64")}`;
  return {
    backdrop,
    versions: Object.fromEntries(
      Object.entries(versions).map(([style, { light, dark }]) => [style, { light: toUrl(light), dark: toUrl(dark ?? light) }]),
    ),
  };
}

const logoTexts = (name: string) => ({ altFr: `Logo ${name}`, altEn: `${name} logo` });

/** Prépare le logo envoyé et enregistre ses fichiers. `uploadId` : la photo de départ, inutile ensuite. */
async function storeLogo({ src, style }: { src: string; style: LogoStyle }, name: string) {
  const upload = await readUploadedLogo(src);
  if (!upload) return null;
  const { versions } = await renderLogo(upload.file);
  const files = versions[style] ?? versions.original;
  if (!files) return null;

  const results = await Promise.allSettled([files.light, files.dark].map((file) => file && uploadLogo(file)));
  const [light, dark] = results.map((result) => (result.status === "fulfilled" ? result.value : null));
  try {
    if (!light || (files.dark && !dark)) throw new Error("Envoi du logo impossible");
    const create = (file: typeof light) =>
      prisma.media.create({
        data: { provider: "CLOUDINARY", ...file, ...logoTexts(name), folder: LOGO_FOLDER },
        select: { id: true },
      });
    const [logo, logoDark] = await prisma.$transaction([light, dark].filter((file) => file !== null).map(create));
    return { uploadId: upload.id, ids: { logoId: logo.id, logoDarkId: logoDark?.id ?? null } };
  } catch (error) {
    await Promise.allSettled([light, dark].map((file) => file && deleteUpload(file.src)));
    throw error;
  }
}

const toDbValues = ({ name, website, nameColor, published }: PartnerFormValues) => ({
  name,
  website: website || null,
  nameColor: nameColor || null,
  published,
});

const missingLogo = { error: "Le logo n'a pas été reçu. Envoyez-le à nouveau." };

export async function createPartner(values: PartnerFormValues) {
  const stored = values.newLogo && (await storeLogo(values.newLogo, values.name));
  if (!stored) return missingLogo;
  const { logoId, logoDarkId } = stored.ids;
  try {
    const last = await prisma.partner.aggregate({ _max: { order: true } });
    const order = (last._max.order ?? -1) + 1;
    await prisma.partner.create({ data: { ...toDbValues(values), logoId, logoDarkId, order } });
  } catch (error) {
    await discardUnused([logoId, logoDarkId]);
    throw error;
  }
  await discardUnused([stored.uploadId]);
  return true;
}

export async function updatePartner(id: string, values: PartnerFormValues) {
  const before = await prisma.partner.findUnique({ where: { id }, select: { logoId: true, logoDarkId: true } });
  if (!before) return false;

  if (!values.newLogo) {
    await prisma.partner.update({
      where: { id },
      data: { ...toDbValues(values), logo: { update: logoTexts(values.name) } },
    });
    return true;
  }

  const stored = await storeLogo(values.newLogo, values.name);
  if (!stored) return missingLogo;
  const { logoId, logoDarkId } = stored.ids;
  try {
    await prisma.partner.update({ where: { id }, data: { ...toDbValues(values), logoId, logoDarkId } });
  } catch (error) {
    await discardUnused([logoId, logoDarkId]);
    throw error;
  }
  await discardUnused([stored.uploadId, before.logoId, before.logoDarkId]);
  return true;
}

export async function updatePartnerVisibility(id: string, published: boolean) {
  return (await prisma.partner.updateMany({ where: { id }, data: { published } })).count > 0;
}

export async function reorderPartner(id: string, direction: MoveDirection) {
  const rows = await prisma.partner.findMany({ orderBy: partnerOrder, select: { id: true } });
  return moveRow("partners", rows, id, direction);
}

/** Supprime le partenaire et ses logos. */
export async function removePartner(id: string) {
  const partner = await prisma.partner.findUnique({ where: { id }, select: { logoId: true, logoDarkId: true } });
  if (!partner) return false;
  await prisma.partner.deleteMany({ where: { id } });
  await discardUnused([partner.logoId, partner.logoDarkId]);
  return true;
}
