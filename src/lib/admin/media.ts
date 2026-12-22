import { z } from "zod";

export const mediaKindLabels = {
  AJOUTEES: "Ajoutées",
  SITE: "Photos du site",
  LOGOS: "Logos",
} as const;

export type MediaKind = keyof typeof mediaKindLabels;

export type MediaItem = {
  src: string;
  kind: MediaKind;
  /** Présent pour les photos ajoutées dans l'admin, les seules que l'on peut décrire ou supprimer ici */
  id?: string;
  altFr: string;
  altEn: string;
  /** « 1600 × 1200 px · ajoutée le 22 déc. 2026 » */
  details: string;
  /** Endroits du site où la photo est utilisée */
  usage: string[];
};

/** Photo proposée dans un sélecteur d'image */
export type PhotoOption = { src: string; alt: string };

const altSchema = z.string().trim().max(200);
export const mediaTextsSchema = z.object({ altFr: altSchema, altEn: altSchema });
export type MediaTexts = z.infer<typeof mediaTextsSchema>;

const percent = "(?:100|[1-9]?[0-9])%";
/** Point gardé visible d'une photo recadrée : « 50% 30% » */
export const positionSchema = z.string().regex(new RegExp(`^${percent} ${percent}$`));

export type UploadTicket = { url: string; fields: { public_id: string } & Record<string, string> };

type Failure = { ok: false; error: string };

/** Actions serveur nécessaires pour envoyer une photo */
export type UploadActions = {
  onPrepare: () => Promise<{ ok: true; ticket: UploadTicket } | Failure>;
  onRegister: (publicId: string) => Promise<{ ok: true; src: string } | Failure>;
};
