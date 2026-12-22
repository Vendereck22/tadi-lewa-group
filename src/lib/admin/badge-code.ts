import "server-only";
import { randomInt } from "node:crypto";
import { encode } from "uqr";
import { BADGE_ALPHABET, BADGE_CODE_LENGTH, type QrDrawing } from "@/lib/admin/badges";
import { publicSiteUrl } from "@/lib/site-url";

export const createCode = (length: number) =>
  Array.from({ length }, () => BADGE_ALPHABET[randomInt(BADGE_ALPHABET.length)]).join("");

/** Code au hasard : seul, il ne dit rien de l'exposant */
export const createBadgeCode = () => createCode(BADGE_CODE_LENGTH);

/** Ce que lit le téléphone : la page du badge, ou le code seul tant que le site n'est pas en ligne */
function badgeTarget(code: string) {
  const site = publicSiteUrl();
  return site ? `${site}/badge/${code}` : code;
}

const MARGIN = 4;

export function drawBadgeQr(code: string): QrDrawing {
  const { data, size } = encode(badgeTarget(code), { ecc: "M", boostEcc: true, border: 0 });
  // Cases noires voisines réunies en une seule barre, pour un tracé court
  const bars = data.flatMap((row, y) => {
    const line = row.map((dark) => (dark ? "1" : "0")).join("");
    return Array.from(line.matchAll(/1+/g), ({ 0: { length }, index }) => `M${index + MARGIN} ${y + MARGIN}h${length}v1h-${length}z`);
  });
  return { size: size + 2 * MARGIN, path: bars.join("") };
}
