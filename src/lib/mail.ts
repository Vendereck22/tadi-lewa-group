import "server-only";
import { createTransport } from "nodemailer";

// Envoi des emails par SMTP : Gmail, Brevo ou l'adresse professionnelle de l'hébergeur (voir README).

const SENDER_NAME = "TADI LEWA GROUP";
/** Connexions ouvertes en même temps vers le serveur d'envoi */
export const MAIL_CONNECTIONS = 3;

function readConfig() {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASSWORD: pass, MAIL_FROM } = process.env;
  if (!host || !user || !pass) return null;
  return { host, port: Number(SMTP_PORT) || 587, user, pass, from: MAIL_FROM || user };
}

export const isMailConfigured = () => readConfig() !== null;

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

/** Refus du serveur d'envoi, expliqué pour l'admin */
export class MailError extends Error {}

/** Ouvre la connexion et la vérifie. À refermer avec `close()`. */
export async function openMailer() {
  const config = readConfig();
  if (!config) throw new MailError("L'envoi d'emails n'est pas encore configuré.");

  const transport = createTransport({
    pool: true,
    maxConnections: MAIL_CONNECTIONS,
    host: config.host,
    port: config.port,
    secure: config.port === 465,
    // Le mot de passe ne part jamais en clair (sauf vers une messagerie de test sur cet ordinateur)
    requireTLS: config.host !== "localhost",
    auth: { user: config.user, pass: config.pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });

  try {
    await transport.verify();
  } catch (error) {
    transport.close();
    console.error("[mail] connexion impossible :", describeMailError(error));
    throw new MailError(
      readError(error).code === "EAUTH"
        ? "La messagerie refuse la connexion : vérifiez SMTP_USER et SMTP_PASSWORD."
        : "Serveur d'envoi injoignable : vérifiez la connexion internet, SMTP_HOST et SMTP_PORT.",
    );
  }

  return {
    send: (mail: OutgoingMail) =>
      transport.sendMail({ ...mail, from: { name: SENDER_NAME, address: config.from } }),
    close: () => transport.close(),
  };
}

export type Mailer = Awaited<ReturnType<typeof openMailer>>;

function readError(error: unknown) {
  return (error ?? {}) as { code?: string; command?: string; response?: string; responseCode?: number; permanent?: boolean };
}

/** Pour les journaux : le message complet contient l'adresse du destinataire. */
export function describeMailError(error: unknown) {
  const { code, command, responseCode } = readError(error);
  return [code, command, responseCode].filter(Boolean).join(" ") || "erreur inconnue";
}

const LIMIT_REACHED = /\b[45]\.4\.5\b|sending (limit|quota)|emails? per (hour|day)|rate limit|too many (messages|emails)/i;

/**
 * Pourquoi un email n'est pas parti.
 * - « adresse » : seul ce destinataire est en cause ;
 * - « limite » : la messagerie n'accepte plus d'envoi pour le moment ;
 * - « autre » : refus ou coupure, qui peut toucher aussi les suivants.
 */
export function readFailure(error: unknown): { kind: "adresse" | "limite" | "autre"; reason: string } {
  const { command, response = "", responseCode, permanent } = readError(error);
  if (!responseCode) return { kind: "autre", reason: "Connexion coupée pendant l'envoi : le message est peut-être arrivé." };
  if (LIMIT_REACHED.test(response)) return { kind: "limite", reason: "Limite d'envoi de la messagerie atteinte." };
  if (command === "RCPT TO" && permanent) return { kind: "adresse", reason: "Adresse refusée : elle n'existe pas ou n'existe plus." };
  return { kind: "autre", reason: `Message refusé par le serveur d'envoi (code ${responseCode}).` };
}
