import "server-only";
import { findMediaId } from "@/lib/admin/media-data";
import type { PagePhotoFormValues } from "@/lib/admin/page-photos";
import {
  toContactForm,
  toContactSettings,
  toSocialForm,
  toSocialLinks,
  type ContactFormValues,
  type SocialFormValues,
} from "@/lib/admin/settings";
import {
  defaultPagePhotos,
  defaultPosition,
  pagePhotoKeys,
  type PagePhotoKey,
} from "@/lib/data/page-photos";
import { prisma } from "@/lib/db";
import { readContactSettings, readSocialLinks } from "@/lib/settings";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

export const getContactForm = async () => toContactForm(await readContactSettings());

export const getSocialForm = async () => toSocialForm(await readSocialLinks());

async function writeSetting(key: "contact" | "social", value: object) {
  await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  return true;
}

export const updateContact = (values: ContactFormValues) => writeSetting("contact", toContactSettings(values));

export const updateSocialLinks = (values: SocialFormValues) => writeSetting("social", toSocialLinks(values));

export async function getPagePhotoForms() {
  const rows = await prisma.pagePhoto.findMany({ include: { media: { select: { src: true } } } });
  const forms = pagePhotoKeys.map((key): [PagePhotoKey, PagePhotoFormValues] => {
    const row = rows.find((entry) => entry.key === key);
    return [key, { photo: row?.media.src ?? defaultPagePhotos[key], position: row?.position ?? defaultPosition(key) }];
  });
  return Object.fromEntries(forms) as Record<PagePhotoKey, PagePhotoFormValues>;
}

export async function updatePagePhoto(key: PagePhotoKey, { photo, position }: PagePhotoFormValues) {
  const data = { mediaId: await findMediaId(photo), position };
  await prisma.pagePhoto.upsert({ where: { key }, update: data, create: { key, ...data } });
  return true;
}
