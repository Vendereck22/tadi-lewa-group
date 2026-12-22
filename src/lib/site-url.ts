import "server-only";

/**
 * Adresse publique du site, pour les liens placés dans les emails.
 * Null tant que le site n'est pas en ligne : un lien vers localhost ne marcherait chez personne.
 */
export function publicSiteUrl() {
  const { AUTH_URL, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  const address = AUTH_URL || (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`);
  if (!address || !URL.canParse(address)) return null;
  const { origin, protocol } = new URL(address);
  return protocol === "https:" ? origin : null;
}
