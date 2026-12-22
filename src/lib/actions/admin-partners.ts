"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { moveDirections, type MoveDirection } from "@/lib/admin/ordering";
import {
  newPartnerSchema,
  partnerFormSchema,
  type LogoPreviewResult,
  type PartnerFormValues,
} from "@/lib/admin/partners";
import {
  createPartner,
  getLogoPreview,
  removePartner,
  reorderPartner,
  updatePartner,
  updatePartnerVisibility,
} from "@/lib/admin/partners-data";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { PARTNERS_TAG } from "@/lib/partners";

// Le site affiche la modification dès la visite suivante
function refreshPartners() {
  updateTag(PARTNERS_TAG);
  refresh();
}

/** Montre le logo envoyé dans chaque affichage possible, avant l'enregistrement. */
export async function previewLogo(src: string): Promise<LogoPreviewResult> {
  await requireAdmin();
  const parsed = z.string().min(1).max(500).safeParse(src);
  try {
    const preview = parsed.success ? await getLogoPreview(parsed.data) : null;
    return preview ? { ok: true, preview } : { ok: false, error: "Logo introuvable. Envoyez-le à nouveau." };
  } catch (error) {
    console.error("[admin] aperçu du logo impossible :", error instanceof Error ? error.name : "erreur inconnue");
    return { ok: false, error: "Ce logo n'a pas pu être lu. Essayez avec un fichier PNG ou JPG." };
  }
}

export async function savePartner(values: PartnerFormValues, id?: string) {
  return id === undefined
    ? runAdminAction(z.tuple([newPartnerSchema]), [values], createPartner, refreshPartners)
    : runAdminAction(z.tuple([idSchema, partnerFormSchema]), [id, values], updatePartner, refreshPartners);
}

export async function setPartnerVisibility(id: string, published: boolean) {
  return runAdminAction(z.tuple([idSchema, z.boolean()]), [id, published], updatePartnerVisibility, refreshPartners);
}

export async function movePartner(id: string, direction: MoveDirection) {
  return runAdminAction(z.tuple([idSchema, z.enum(moveDirections)]), [id, direction], reorderPartner, refreshPartners);
}

export async function deletePartner(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removePartner, refreshPartners);
}
