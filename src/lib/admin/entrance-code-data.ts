import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { createCode } from "@/lib/admin/badge-code";
import { ACCESS_CODE_LENGTH, readAccessCode, type EntranceCodeInfo } from "@/lib/admin/entrance-code";
import { prisma } from "@/lib/db";

// Code partagé par les agents d'entrée. Une fois saisi, le téléphone garde un secret (cookie), relu en base
// à chaque badge : un code arrêté, remplacé ou expiré ferme aussitôt l'accès de tous les téléphones.

const LIFETIME = 48 * 60 * 60 * 1000;
const COOKIE = "acces-badges";

const dayFormat = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Kinshasa" });
const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kinshasa" });
const describeExpiry = (date: Date) => `${dayFormat.format(date)} à ${timeFormat.format(date)}`;

/** Code en cours, null s'il n'y en a pas ou s'il a expiré. Réservé à l'admin. */
export async function getEntranceCode(): Promise<EntranceCodeInfo | null> {
  const now = new Date();
  const row = await prisma.entranceCode.findFirst({ where: { expiresAt: { gt: now } } });
  return (
    row && {
      code: row.code,
      expiresAt: row.expiresAt.getTime(),
      now: now.getTime(),
      until: describeExpiry(row.expiresAt),
      createdBy: row.createdBy,
    }
  );
}

/** Nouveau code pour 48 heures. Il remplace l'ancien. */
export async function createEntranceCode(createdBy: string) {
  const now = new Date();
  const values = {
    code: createCode(ACCESS_CODE_LENGTH),
    token: randomBytes(32).toString("base64url"),
    expiresAt: new Date(now.getTime() + LIFETIME),
    createdBy,
    createdAt: now,
  };
  await prisma.entranceCode.upsert({ where: { id: 1 }, create: values, update: values });
  return true;
}

/** Vrai aussi si le code était déjà arrêté */
export async function stopEntranceCode() {
  await prisma.entranceCode.deleteMany();
  return true;
}

/** Ouvre les badges sur ce téléphone jusqu'à l'expiration du code ; false si le code n'est pas le bon. */
export async function openBadgeAccess(text: string) {
  const code = readAccessCode(text);
  if (!code) return false;
  const row = await prisma.entranceCode.findFirst({ where: { code, expiresAt: { gt: new Date() } } });
  if (!row) return false;
  (await cookies()).set(COOKIE, row.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/badge",
    expires: row.expiresAt,
  });
  return true;
}

/** Accès de ce téléphone, null si le code n'a pas été saisi ou n'est plus valable */
export async function getBadgeAccess() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = await prisma.entranceCode.findUnique({ where: { token } });
  return row && row.expiresAt > new Date() ? { until: describeExpiry(row.expiresAt) } : null;
}
