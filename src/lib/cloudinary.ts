import "server-only";
import { randomUUID } from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

// Côté serveur uniquement : la clé secrète ne quitte jamais le serveur.
const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });

export const UPLOAD_FOLDER = "tadi-lewa/medias";
/** Logos préparés par le serveur (src/lib/admin/logo.ts) */
export const LOGO_FOLDER = "tadi-lewa/logos";

const UUID = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const uploadId = new RegExp(`^${UPLOAD_FOLDER}/${UUID}$`);
const uploadIdInUrl = new RegExp(`/((?:${UPLOAD_FOLDER}|${LOGO_FOLDER})/${UUID})\\.[a-z]+$`);

export const isUploadId = (value: unknown): value is string => typeof value === "string" && uploadId.test(value);

/**
 * Autorise l'envoi d'une seule photo, du navigateur vers Cloudinary. Nom, dossier, formats et taille
 * sont fixés et signés ici : le navigateur ne peut rien y changer, ni remplacer une photo existante.
 */
export function createUploadTicket() {
  if (!cloudName || !apiKey || !apiSecret) throw new Error("Clés Cloudinary manquantes dans .env");
  const params = {
    allowed_formats: "jpg,png,webp,avif,heic",
    asset_folder: UPLOAD_FOLDER,
    overwrite: "false",
    public_id: `${UPLOAD_FOLDER}/${randomUUID()}`,
    timestamp: String(Math.round(Date.now() / 1000)),
    // Appliqué avant l'enregistrement. force_strip retire la position GPS des photos de téléphone :
    // sans lui, elle resterait lisible dans les petites photos, qui ne sont pas réduites.
    transformation: "c_limit,fl_force_strip,h_2560,q_90,w_2560",
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    fields: { ...params, api_key: apiKey, signature: cloudinary.utils.api_sign_request(params, apiSecret) },
  };
}

/** Relit la photo chez Cloudinary : on ne se fie pas aux valeurs envoyées par le navigateur. */
export async function readUpload(publicId: string) {
  const file: { secure_url: string; format: string; width: number; height: number } =
    await cloudinary.api.resource(publicId);
  // HEIC (iPhone) et AVIF : adresse en .jpg, Cloudinary fait la conversion
  const extension = ["png", "webp"].includes(file.format) ? file.format : "jpg";
  return {
    src: file.secure_url.replace(/\.[a-z0-9]+$/i, `.${extension}`),
    width: file.width,
    height: file.height,
  };
}

/** Enregistre un logo préparé par le serveur (WebP). */
export async function uploadLogo(file: Buffer) {
  const { secure_url, width, height } = await cloudinary.uploader.upload(
    `data:image/webp;base64,${file.toString("base64")}`,
    { public_id: `${LOGO_FOLDER}/${randomUUID()}`, asset_folder: LOGO_FOLDER, overwrite: false },
  );
  return { src: secure_url, width, height };
}

export async function deleteUpload(src: string) {
  const publicId = uploadIdInUrl.exec(src)?.[1];
  if (publicId) await cloudinary.uploader.destroy(publicId, { invalidate: true });
}
