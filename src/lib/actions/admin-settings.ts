"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { pagePhotoFormSchema, pagePhotoKeySchema, type PagePhotoFormValues } from "@/lib/admin/page-photos";
import { runAdminAction } from "@/lib/admin/run-action";
import {
  contactFormSchema,
  socialFormSchema,
  type ContactFormValues,
  type SocialFormValues,
} from "@/lib/admin/settings";
import { updateContact, updatePagePhoto, updateSocialLinks } from "@/lib/admin/settings-data";
import type { PagePhotoKey } from "@/lib/data/page-photos";
import { PAGE_PHOTOS_TAG } from "@/lib/page-photos";
import { SETTINGS_TAG } from "@/lib/settings";

// Le site affiche la modification dès la visite suivante
function refreshSettings() {
  updateTag(SETTINGS_TAG);
  refresh();
}

function refreshPagePhotos() {
  updateTag(PAGE_PHOTOS_TAG);
  refresh();
}

export async function saveContact(values: ContactFormValues) {
  return runAdminAction(z.tuple([contactFormSchema]), [values], updateContact, refreshSettings);
}

export async function saveSocialLinks(values: SocialFormValues) {
  return runAdminAction(z.tuple([socialFormSchema]), [values], updateSocialLinks, refreshSettings);
}

export async function savePagePhoto(key: PagePhotoKey, values: PagePhotoFormValues) {
  return runAdminAction(
    z.tuple([pagePhotoKeySchema, pagePhotoFormSchema]),
    [key, values],
    updatePagePhoto,
    refreshPagePhotos,
  );
}
