import "server-only";
import { randomInt } from "node:crypto";
import { CredentialsSignin } from "next-auth";
import { hashPassword, verifyDummyPassword, verifyPassword } from "@/lib/admin/password";
import { MAX_PIN_TRIES, PIN_LENGTH, PIN_LOCK_MINUTES, PIN_MINUTES, PIN_RESEND_SECONDS } from "@/lib/admin/pin";
import type { AdminUser } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { describeMailError, readFailure, sendMail } from "@/lib/mail";
import { renderPinEmail } from "@/lib/pin-email";
import { ipFromHeaders, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import type { LoginValues } from "@/lib/schemas/admin";
import { getContact } from "@/lib/settings";

// Connexion à l'admin : le mot de passe, puis le code PIN reçu par email.
// La session ne s'ouvre qu'avec les deux (src/auth.ts).

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
/** Codes envoyés au même compte pendant cette durée, remis à zéro par une connexion réussie */
const MAX_PIN_EMAILS = 5;
const pinEmails = (id: string) => `pin:${id}`;

const noPin = { pinHash: null, pinExpiresAt: null, pinResendAt: null };

type RefusalCode = "too_many_attempts" | "invalid" | "pin_invalid" | "pin_expired" | "pin_locked" | "pin_not_sent";

/** Connexion refusée. `reason` s'affiche telle quelle. */
export class LoginRefused extends CredentialsSignin {
  readonly reason: string;

  constructor(code: RefusalCode, reason: string) {
    super();
    this.code = code;
    this.reason = reason;
  }
}

const count = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

function pinLocked(until: Date) {
  const minutes = Math.max(1, Math.ceil((until.getTime() - Date.now()) / 60_000));
  return new LoginRefused("pin_locked", `Trop de codes PIN incorrects. Réessayez dans ${count(minutes, "minute")}.`);
}

const pinExpired = () => new LoginRefused("pin_expired", "Ce code n'est plus valable. Demandez-en un nouveau.");

/** Compte correspondant à l'email et au mot de passe */
export async function checkPassword(values: LoginValues, headers: Headers): Promise<AdminUser> {
  const email = values.email.toLowerCase();
  const byAccount = rateLimit(`login:account:${email}`, 5, LOGIN_WINDOW_MS);
  const byIp = rateLimit(`login:ip:${ipFromHeaders(headers)}`, 20, LOGIN_WINDOW_MS);
  if (!byAccount.ok || !byIp.ok) {
    throw new LoginRefused("too_many_attempts", "Trop de tentatives. Réessayez dans 15 minutes.");
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const valid = user
    ? await verifyPassword(user.passwordHash, values.password)
    : await verifyDummyPassword(values.password);
  // Même message que l'email existe ou non : on ne révèle pas quels comptes existent
  if (!user || !valid) throw new LoginRefused("invalid", "Email ou mot de passe incorrect.");

  resetRateLimit(`login:account:${email}`);
  if (user.pinLockedUntil && user.pinLockedUntil > new Date()) throw pinLocked(user.pinLockedUntil);
  return user;
}

/**
 * Envoie un nouveau code PIN à l'adresse du compte, sauf s'il vient d'en recevoir un.
 * Renvoie l'attente, en secondes, avant de pouvoir en demander un autre.
 */
export async function sendPin({ id, email, name, pinResendAt }: AdminUser) {
  const now = Date.now();
  const wait = pinResendAt ? Math.ceil((pinResendAt.getTime() - now) / 1000) : 0;
  if (wait > 0) return wait;

  if (!rateLimit(pinEmails(id), MAX_PIN_EMAILS, LOGIN_WINDOW_MS).ok) {
    throw new LoginRefused("too_many_attempts", "Trop de codes PIN demandés. Réessayez dans 15 minutes.");
  }

  const pin = randomInt(10 ** PIN_LENGTH).toString().padStart(PIN_LENGTH, "0");
  const pinHash = await hashPassword(pin);
  // Enregistré avant l'envoi : deux demandes faites en même temps n'envoient qu'un email
  const { count: saved } = await prisma.adminUser.updateMany({
    where: { id, pinResendAt },
    data: {
      pinHash,
      pinExpiresAt: new Date(now + PIN_MINUTES * 60_000),
      pinResendAt: new Date(now + PIN_RESEND_SECONDS * 1000),
    },
  });
  if (saved === 0) return PIN_RESEND_SECONDS;

  try {
    const contact = await getContact("fr");
    await sendMail({
      to: email,
      ...renderPinEmail({ name, pin }, { address: contact.address.join(", "), email: contact.email }),
      headers: { "Auto-Submitted": "auto-generated", "X-Auto-Response-Suppress": "All" },
    });
  } catch (error) {
    console.error("[connexion] code PIN non envoyé :", describeMailError(error));
    await prisma.adminUser.updateMany({ where: { id, pinHash }, data: noPin });
    throw new LoginRefused("pin_not_sent", `Le code PIN n'a pas pu être envoyé. ${readFailure(error).reason}`);
  }
  return PIN_RESEND_SECONDS;
}

/**
 * Vérifie le code reçu par email, pour un compte dont le mot de passe est bon.
 * Les essais se comptent en base, pas en mémoire : six chiffres se devinent vite si chaque instance
 * du site a son propre compteur. L'essai est compté avant la vérification, même pour des envois
 * simultanés, et un nouveau code ne remet pas le compteur à zéro.
 */
export async function checkPin({ id, pinHash, pinExpiresAt, pinLockedUntil }: AdminUser, pin: string) {
  if (!pinHash || !pinExpiresAt || pinExpiresAt <= new Date()) throw pinExpired();
  if (pinLockedUntil) {
    // Blocage terminé (sinon checkPassword aurait refusé) : on repart de zéro, une seule fois
    await prisma.adminUser.updateMany({
      where: { id, pinLockedUntil },
      data: { pinAttempts: 0, pinLockedUntil: null },
    });
  }
  const { pinAttempts } = await prisma.adminUser.update({
    where: { id },
    data: { pinAttempts: { increment: 1 } },
    select: { pinAttempts: true },
  });

  if (pinAttempts <= MAX_PIN_TRIES && (await verifyPassword(pinHash, pin))) {
    // Un code n'ouvre qu'une session : la deuxième demande ne le trouve plus
    const { count: used } = await prisma.adminUser.updateMany({
      where: { id, pinHash },
      data: { ...noPin, pinAttempts: 0, pinLockedUntil: null, lastLoginAt: new Date() },
    });
    if (used === 0) throw pinExpired();
    resetRateLimit(pinEmails(id));
    return;
  }
  if (pinAttempts < MAX_PIN_TRIES) {
    throw new LoginRefused("pin_invalid", `Code PIN incorrect. Encore ${count(MAX_PIN_TRIES - pinAttempts, "essai")}.`);
  }
  const until = new Date(Date.now() + PIN_LOCK_MINUTES * 60_000);
  await prisma.adminUser.updateMany({ where: { id, pinLockedUntil: null }, data: { ...noPin, pinLockedUntil: until } });
  throw pinLocked(until);
}
