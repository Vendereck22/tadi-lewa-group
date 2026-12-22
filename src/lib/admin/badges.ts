import { fairHref } from "@/lib/admin/fairs";

export const badgesHref = (fairId: string) => `${fairHref(fairId)}/badges`;
/** Fiche d'un badge pour un compte connecté */
export const badgeHref = (code: string) => `/admin/badges/${encodeURIComponent(code)}`;

// Sans 0, 1, I, L ni O : ils se confondent quand on recopie un code à la main
export const BADGE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const BADGE_CODE_LENGTH = 8;

/** « K7M49QXP » → « K7M4-9QXP » */
export const formatBadgeCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** Code lu ou recopié (minuscules, tiret ou espaces acceptés) ; null si ce n'en est pas un */
export function readBadgeCode(text: string) {
  const code = text.toUpperCase().replace(/[\s-]/g, "");
  return code.length === BADGE_CODE_LENGTH && /^[2-9A-Z]+$/.test(code) ? code : null;
}

/** Badges envoyés à chaque demande : au-delà, un hébergeur pourrait couper le traitement */
export const BADGE_BATCH = 9;

/** Dessin du code QR : un tracé SVG sur une grille de `size` cases, marge blanche comprise */
export type QrDrawing = { size: number; path: string };

export type BadgeItem = {
  /** Identifiant de la table donnée */
  id: string;
  number: number;
  name: string;
  company: string | null;
  code: string;
  qr: QrDrawing;
  /** Jour du dernier envoi par email */
  sentAt: string | null;
  /** La table a changé depuis : le badge envoyé n'est plus bon */
  outdated: boolean;
};

export type FairBadges = {
  fair: { id: string; name: string; dates: string };
  badges: BadgeItem[];
  /** Le code QR contient l'adresse du site : un téléphone l'ouvre directement */
  opensSite: boolean;
};

export type SendBadgesResult =
  | {
      ok: true;
      sent: string[];
      failures: { name: string; reason: string }[];
      /** Inutile de continuer avec les suivants (limite atteinte, messagerie en panne…) */
      stopped?: string;
    }
  | { ok: false; error: string };
