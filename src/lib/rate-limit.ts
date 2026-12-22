import "server-only";
import { headers } from "next/headers";

// Compteur en mémoire, propre à chaque instance. Suffisant contre les robots et le
// bourrage d'identifiants ; en multi-instance, passer à un stockage partagé (Upstash).

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/** Compte un essai pour `key` ; `ok: false` au-delà de `limit` essais dans la fenêtre `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();

  // Ménage de temps en temps, pour ne pas garder les vieux compteurs en mémoire
  if (buckets.size > 10_000) {
    for (const [k, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(k);
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  bucket.count += 1;
  return { ok: bucket.count <= limit };
}

/** Remet le compteur à zéro (ex. après une connexion réussie) */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/**
 * Adresse IP du visiteur. Sur Vercel, `x-forwarded-for` est rempli par la plateforme.
 * Derrière un autre hébergeur, vérifier que son proxy remplace bien cet en-tête.
 */
export function ipFromHeaders(requestHeaders: Headers) {
  return (
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    requestHeaders.get("x-real-ip") ||
    "inconnue"
  );
}

/** Adresse IP du visiteur, depuis une action serveur */
export async function getClientIp() {
  return ipFromHeaders(await headers());
}
