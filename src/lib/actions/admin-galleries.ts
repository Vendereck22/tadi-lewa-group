"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { galleryFormSchema, type GalleryFormValues } from "@/lib/admin/galleries";
import {
  createGalleryPhoto,
  removeGalleryPhoto,
  reorderGalleryPhoto,
  updateGalleryPhoto,
  updateGalleryPhotoVisibility,
} from "@/lib/admin/galleries-data";
import { moveDirections, type MoveDirection } from "@/lib/admin/ordering";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { GALLERIES_TAG } from "@/lib/galleries";

// Le site affiche la modification dès la visite suivante
function refreshGalleries() {
  updateTag(GALLERIES_TAG);
  refresh();
}

export async function saveGalleryPhoto(values: GalleryFormValues, id?: string) {
  return id === undefined
    ? runAdminAction(z.tuple([galleryFormSchema]), [values], createGalleryPhoto, refreshGalleries)
    : runAdminAction(z.tuple([idSchema, galleryFormSchema]), [id, values], updateGalleryPhoto, refreshGalleries);
}

export async function setGalleryPhotoVisibility(id: string, published: boolean) {
  return runAdminAction(
    z.tuple([idSchema, z.boolean()]),
    [id, published],
    updateGalleryPhotoVisibility,
    refreshGalleries,
  );
}

export async function moveGalleryPhoto(id: string, direction: MoveDirection) {
  return runAdminAction(
    z.tuple([idSchema, z.enum(moveDirections)]),
    [id, direction],
    reorderGalleryPhoto,
    refreshGalleries,
  );
}

export async function deleteGalleryPhoto(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeGalleryPhoto, refreshGalleries);
}
