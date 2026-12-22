"use server";

import { refresh } from "next/cache";
import type { CheckInResult } from "@/lib/admin/entrance";
import { getBadgeAccess, openBadgeAccess } from "@/lib/admin/entrance-code-data";
import { recordArrival } from "@/lib/admin/entrance-data";
import { describeDbError } from "@/lib/db";
import { getClientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";

// Actions de la page ouverte par la caméra d'un téléphone, sans compte admin : le code d'accès fait foi.

const TEN_MINUTES = 10 * 60 * 1000;
const MAX_TRIES = 10;

export type AccessState = { error: string; value: string } | null;

/** Code saisi par un agent. S'il est bon, la page affiche le badge scanné. */
export async function enterAccessCode(_previous: AccessState, data: FormData): Promise<AccessState> {
  const entry = data.get("code");
  const value = typeof entry === "string" ? entry.trim().slice(0, 20) : "";
  if (!value) return { error: "Saisissez le code d'accès.", value };

  const key = `acces-badges:${await getClientIp()}`;
  if (!rateLimit(key, MAX_TRIES, TEN_MINUTES).ok) {
    return { error: "Trop d'essais. Attendez 10 minutes, puis recommencez.", value };
  }
  try {
    if (!(await openBadgeAccess(value))) {
      return { error: "Code incorrect ou expiré. Vérifiez-le auprès de votre responsable.", value };
    }
  } catch (error) {
    console.error("[accès badges] vérification impossible :", describeDbError(error));
    return { error: "Vérification impossible pour le moment. Réessayez.", value };
  }
  resetRateLimit(key);
  return null;
}

/** Note l'arrivée du jour d'un badge scanné par un agent. */
export async function confirmArrival(fairId: string, text: string): Promise<CheckInResult> {
  const access = await getBadgeAccess();
  const result: CheckInResult = access
    ? await recordArrival(fairId, text, "code d'accès")
    : { ok: false, error: "Le code d'accès n'est plus valable. Saisissez le nouveau." };
  // Sans accès, la page redemande le code
  refresh();
  return result;
}
