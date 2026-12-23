"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { sendBadgeEmails } from "@/lib/admin/badge-sending";
import { BADGE_BATCH, type SendBadgesResult } from "@/lib/admin/badges";
import type { CheckInResult } from "@/lib/admin/entrance";
import { createEntranceCode, stopEntranceCode } from "@/lib/admin/entrance-code-data";
import { recordArrival, removeArrival } from "@/lib/admin/entrance-data";
import { fairFormSchema, type FairFormValues } from "@/lib/admin/fairs";
import { assignTable, createFair, releaseTable, removeFair, updateFair } from "@/lib/admin/fairs-data";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { describeDbError } from "@/lib/db";

export async function saveFair(values: FairFormValues, id?: string) {
  return id === undefined
    ? runAdminAction(z.tuple([fairFormSchema]), [values], createFair, refresh)
    : runAdminAction(z.tuple([idSchema, fairFormSchema]), [id, values], updateFair, refresh);
}

export async function deleteFair(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeFair, refresh);
}

export async function giveTable(fairId: string, appointmentId: string, number: number, previousTableId?: string) {
  return runAdminAction(
    z.tuple([idSchema, idSchema, z.int().positive(), idSchema.optional()]),
    [fairId, appointmentId, number, previousTableId],
    assignTable,
    refresh,
  );
}

export async function freeTable(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], releaseTable, refresh);
}

/** Envoie un groupe de badges par email ; la page demande les suivants jusqu'au dernier. */
export async function sendBadges(fairId: string, tableIds: string[]): Promise<SendBadgesResult> {
  await requireAdmin();
  const parsed = z.tuple([idSchema, z.array(idSchema).min(1).max(BADGE_BATCH)]).safeParse([fairId, tableIds]);
  if (!parsed.success) return { ok: false, error: "Demande invalide." };
  try {
    return await sendBadgeEmails(...parsed.data);
  } catch (error) {
    console.error("[badges] envoi interrompu :", describeDbError(error));
    return { ok: false, error: "Envoi interrompu. Vérifiez la colonne « Email » avant de recommencer." };
  }
}

/** Confirmation d'un seul exposant : la liste revient à jour avec la réponse. */
export async function sendConfirmation(fairId: string, tableId: string) {
  await requireAdmin();
  const result = await sendBadges(fairId, [tableId]);
  refresh();
  return result;
}

export async function checkInBadge(fairId: string, text: string): Promise<CheckInResult> {
  const { name } = await requireAdmin();
  const result = await recordArrival(fairId, text, name);
  refresh();
  return result;
}

export async function cancelArrival(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeArrival, refresh);
}

/** Nouveau code d'accès pour les agents d'entrée ; l'ancien ne marche plus. */
export async function generateEntranceCode() {
  const { name } = await requireAdmin();
  return runAdminAction(z.tuple([]), [], () => createEntranceCode(name), refresh);
}

export async function endEntranceCode() {
  return runAdminAction(z.tuple([]), [], stopEntranceCode, refresh);
}
