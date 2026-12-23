import "server-only";
import { randomUUID } from "node:crypto";

// Envoi des emails par Resend, avec l'adresse du domaine (voir README).
// https://resend.com/docs/api-reference/emails/send-email

const API_URL = "https://api.resend.com/emails";
const SENDER_NAME = "TADI LEWA GROUP";
const DEFAULT_FROM = "contact@tadilewagroup.com";
/** Emails envoyés en même temps. Resend accepte 10 demandes par seconde. */
export const MAIL_CONNECTIONS = 3;

const MAX_ATTEMPTS = 3;
const TIMEOUT_MS = 10_000;
const MAX_WAIT_MS = 5_000;

const apiKey = () => process.env.RESEND_API_KEY?.trim();

export const isMailConfigured = () => Boolean(apiKey());

export type OutgoingMail = {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  /** Images affichées dans le message : <img src="cid:…"> */
  attachments?: { filename: string; content: Buffer; cid: string; contentType: string }[];
};

/**
 * Pourquoi un email n'est pas parti.
 * - « adresse » : seul ce destinataire est en cause ;
 * - « arret » : aucun email ne peut partir pour le moment (limite atteinte, réglage à corriger) ;
 * - « autre » : refus ou coupure, qui peut toucher aussi les suivants.
 */
export type MailFailure = "adresse" | "arret" | "autre";

export class MailError extends Error {
  /**
   * `reason` s'affiche dans l'admin. `log` va dans les journaux : jamais le message de Resend, qui peut
   * contenir l'adresse du destinataire.
   */
  constructor(
    readonly kind: MailFailure,
    readonly reason: string,
    log: string,
  ) {
    super(log);
  }
}

/** Envoie un email. Lève une MailError s'il n'est pas parti. */
export async function sendMail({ to, replyTo, subject, html, text, headers, attachments }: OutgoingMail) {
  const key = apiKey();
  if (!key) throw new MailError("arret", "L'envoi d'emails n'est pas encore configuré.", "RESEND_API_KEY manquante");

  const request = {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "tadi-lewa-group/1.0",
      // La même à chaque nouvel essai : Resend n'envoie l'email qu'une fois
      "Idempotency-Key": randomUUID(),
    },
    body: JSON.stringify({
      from: `${SENDER_NAME} <${process.env.MAIL_FROM?.trim() || DEFAULT_FROM}>`,
      to,
      reply_to: replyTo,
      subject,
      html,
      text,
      headers,
      attachments: attachments?.map(({ filename, content, cid, contentType }) => ({
        filename,
        content: content.toString("base64"),
        content_id: cid,
        content_type: contentType,
      })),
    }),
  };

  for (let attempt = 1; ; attempt++) {
    const result = await post(request);
    if (result === "envoyé") return;
    if (!result.retryAfter || attempt === MAX_ATTEMPTS) throw result.error;
    await new Promise((resolve) => setTimeout(resolve, result.retryAfter));
  }
}

/** `retryAfter` : attente en millisecondes avant un nouvel essai, si l'erreur est passagère */
type Refusal = { error: MailError; retryAfter?: number };

async function post(request: RequestInit): Promise<"envoyé" | Refusal> {
  let response: Response;
  try {
    response = await fetch(API_URL, { ...request, cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (error) {
    const log = error instanceof Error ? error.name : "erreur inconnue";
    return {
      error: new MailError("autre", "Connexion coupée pendant l'envoi : le message est peut-être arrivé.", log),
      retryAfter: 1_000,
    };
  }
  if (response.ok) return "envoyé";

  const { name = "", message = "" } = ((await response.json().catch(() => null)) ?? {}) as {
    name?: string;
    message?: string;
  };
  const error = readRefusal(response.status, name, message);
  const passing = response.status >= 500 || name === "rate_limit_exceeded" || name === "concurrent_idempotent_requests";
  if (!passing) return { error };
  const seconds = Number(response.headers.get("retry-after")) || 1;
  return { error, retryAfter: Math.min(seconds * 1_000, MAX_WAIT_MS) };
}

// https://resend.com/docs/api-reference/errors
function readRefusal(status: number, name: string, message: string) {
  const log = `${status} ${name}`.trim();
  if (name === "daily_quota_exceeded") return new MailError("arret", "Limite d'envoi du jour atteinte chez Resend.", log);
  if (name === "monthly_quota_exceeded") return new MailError("arret", "Limite d'envoi du mois atteinte chez Resend.", log);
  if (status === 401 || status === 403 || /api key/i.test(message)) {
    return new MailError("arret", "Resend refuse l'envoi : vérifiez RESEND_API_KEY et le domaine dans Resend.", log);
  }
  if ((status === 400 || status === 422) && /`to`/.test(message)) {
    return new MailError("adresse", "Adresse refusée : elle n'est pas valable.", log);
  }
  return new MailError("autre", `Message refusé par le service d'envoi (code ${status}).`, log);
}

/** Pour les journaux, sans donnée personnelle */
export function describeMailError(error: unknown) {
  if (error instanceof MailError) return error.message;
  return error instanceof Error ? error.name : "erreur inconnue";
}

/** Pour l'admin : ce qui s'est passé, et si les envois suivants sont touchés */
export function readFailure(error: unknown): { kind: MailFailure; reason: string } {
  if (error instanceof MailError) return error;
  return { kind: "autre", reason: "Message non envoyé." };
}
