import "server-only";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { describeDbError } from "@/lib/db";

/** Résultat d'une action de l'admin */
export type AdminActionResult = { ok: true } | { ok: false; error: string };

export const idSchema = z.string().min(1).max(64);

/**
 * Déroulé commun aux actions de l'admin : vérifie le compte puis les valeurs reçues, lance la
 * modification (`change` renvoie false si l'élément n'existe plus, ou la raison d'un refus), et
 * actualise l'affichage.
 */
export async function runAdminAction<Args extends unknown[]>(
  schema: z.ZodType<Args>,
  args: unknown[],
  change: (...args: Args) => Promise<boolean | { error: string }>,
  onDone: () => void,
): Promise<AdminActionResult> {
  await requireAdmin();

  const parsed = schema.safeParse(args);
  if (!parsed.success) return { ok: false, error: "Demande invalide." };

  let result: boolean | { error: string };
  try {
    result = await change(...parsed.data);
  } catch (error) {
    console.error("[admin] modification impossible :", describeDbError(error));
    return { ok: false, error: "Enregistrement impossible pour le moment. Réessayez." };
  }
  onDone();
  if (typeof result === "object") return { ok: false, error: result.error };
  return result ? { ok: true } : { ok: false, error: "Cet élément n'existe plus." };
}
