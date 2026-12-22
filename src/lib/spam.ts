import "server-only";
import type { ActionResult } from "@/lib/actions/contact";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const TEN_MINUTES = 10 * 60 * 1000;

/**
 * Contrôles anti-spam communs aux formulaires publics (à appeler avant la validation).
 * - champ piège rempli : c'est un robot, on répond « envoyé » sans rien faire ;
 * - plus de 5 envois en 10 minutes depuis la même adresse IP : refusé.
 * Renvoie la réponse à donner, ou null si l'envoi peut continuer.
 */
export async function spamCheck(scope: string, values: unknown): Promise<ActionResult | null> {
  const honeypot = (values as { website?: unknown } | null)?.website;
  if (typeof honeypot === "string" && honeypot.length > 0) return { ok: true };

  if (!rateLimit(`${scope}:${await getClientIp()}`, 5, TEN_MINUTES).ok) {
    return { ok: false, error: "tooMany" };
  }
  return null;
}
