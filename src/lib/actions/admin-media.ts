"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { mediaTextsSchema, type MediaTexts, type UploadActions } from "@/lib/admin/media";
import { addPhoto, removePhoto, updatePhotoTexts } from "@/lib/admin/media-data";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { createUploadTicket, isUploadId } from "@/lib/cloudinary";
import { describeDbError } from "@/lib/db";
import { GALLERIES_TAG } from "@/lib/galleries";
import { NEWS_TAG } from "@/lib/news";
import { PAGE_PHOTOS_TAG } from "@/lib/page-photos";

type Prepared = ReturnType<UploadActions["onPrepare"]>;
type Registered = ReturnType<UploadActions["onRegister"]>;

export async function prepareUpload(): Prepared {
  await requireAdmin();
  try {
    return { ok: true, ticket: createUploadTicket() };
  } catch {
    console.error("[admin] envoi de photos impossible : clés Cloudinary manquantes");
    return { ok: false, error: "L'envoi de photos n'est pas configuré." };
  }
}

export async function registerPhoto(publicId: string): Registered {
  await requireAdmin();
  if (!isUploadId(publicId)) return { ok: false, error: "Demande invalide." };
  try {
    return { ok: true, src: await addPhoto(publicId) };
  } catch (error) {
    console.error("[admin] photo non enregistrée :", describeDbError(error));
    return { ok: false, error: "Photo envoyée mais non enregistrée. Réessayez." };
  }
}

// Les actualités, les galeries et les pages affichent la description de leurs photos
function refreshPhotos() {
  updateTag(NEWS_TAG);
  updateTag(GALLERIES_TAG);
  updateTag(PAGE_PHOTOS_TAG);
  refresh();
}

export async function savePhotoTexts(id: string, texts: MediaTexts) {
  return runAdminAction(z.tuple([idSchema, mediaTextsSchema]), [id, texts], updatePhotoTexts, refreshPhotos);
}

export async function deletePhoto(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removePhoto, refreshPhotos);
}
