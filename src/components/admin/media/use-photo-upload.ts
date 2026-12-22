import { useState } from "react";
import type { UploadActions, UploadTicket } from "@/lib/admin/media";

const MAX_SIDE = 2560;
const MAX_BYTES = 10 * 1024 * 1024; // limite de Cloudinary
const LIGHT_BYTES = 1.5 * 1024 * 1024;
const TIMEOUT = 5 * 60 * 1000;

export type PhotoUpload = {
  id: string;
  name: string;
  /** Pourcentage envoyé */
  progress: number;
  status: "attente" | "envoi" | "ok" | "erreur";
  error?: string;
};

/** Réduit la photo avant l'envoi : quelques centaines de Ko au lieu de plusieurs Mo, utile sur une connexion lente. */
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) return file; // format que le navigateur ne lit pas (HEIC) : envoyé tel quel

  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  if (scale === 1 && file.size <= LIGHT_BYTES) return file;

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  if (!context) return file;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();

  // WebP garde la transparence des PNG
  const type = file.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const small = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
  return small && (scale < 1 || small.size < file.size) ? small : file;
}

function send(ticket: UploadTicket, photo: Blob, onProgress: (progress: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const body = new FormData();
    for (const [name, value] of Object.entries(ticket.fields)) body.append(name, value);
    body.append("file", photo);

    const interrupted = () => reject(new Error("Connexion interrompue. Réessayez."));
    const request = new XMLHttpRequest();
    request.open("POST", ticket.url);
    request.timeout = TIMEOUT;
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status === 200) resolve();
      else if (request.status === 400) reject(new Error("Format non accepté ou fichier abîmé."));
      else reject(new Error("Envoi refusé pour le moment. Réessayez."));
    };
    request.onerror = interrupted;
    request.ontimeout = interrupted;
    request.send(body);
  });
}

/**
 * Envoi de photos vers la médiathèque, l'une après l'autre. `onUploaded` reçoit l'adresse de chaque photo ;
 * `add` se termine quand ce traitement est fini.
 */
export function usePhotoUpload(
  { onPrepare, onRegister }: UploadActions,
  onUploaded: (src: string) => void | Promise<void>,
) {
  const [uploads, setUploads] = useState<PhotoUpload[]>([]);
  const busy = uploads.some((upload) => upload.status === "attente" || upload.status === "envoi");

  function update(id: string, values: Partial<PhotoUpload>) {
    setUploads((list) => list.map((upload) => (upload.id === id ? { ...upload, ...values } : upload)));
  }

  async function uploadOne(id: string, file: File) {
    update(id, { status: "envoi" });
    const photo = await shrink(file);
    if (photo.size > MAX_BYTES) throw new Error("Photo trop lourde (10 Mo maximum).");
    const prepared = await onPrepare();
    if (!prepared.ok) throw new Error(prepared.error);
    await send(prepared.ticket, photo, (progress) => update(id, { progress }));
    const registered = await onRegister(prepared.ticket.fields.public_id);
    if (!registered.ok) throw new Error(registered.error);
    update(id, { status: "ok", progress: 100 });
    await onUploaded(registered.src);
  }

  async function add(files: File[]) {
    if (busy || files.length === 0) return;
    // Pas de crypto.randomUUID : absent hors HTTPS (site ouvert par l'adresse réseau en développement)
    const start = Date.now();
    const batch = files.map((file, index) => ({ id: `${start}-${index}`, file }));
    setUploads(batch.map(({ id, file }) => ({ id, name: file.name, progress: 0, status: "attente" })));
    for (const { id, file } of batch) {
      try {
        await uploadOne(id, file);
      } catch (error) {
        const message = error instanceof Error && error.message ? error.message : "Envoi impossible. Réessayez.";
        update(id, { status: "erreur", error: message });
      }
    }
  }

  return { uploads, busy, add, clear: () => setUploads([]) };
}
