import "server-only";
import { getTranslations } from "next-intl/server";
import { after } from "next/server";
import { registrationSections } from "@/lib/admin/registrations";
import { renderContactAlert, renderContactConfirmation, type ContactRequest } from "@/lib/contact-email";
import { describeMailError, isMailConfigured, MailError, openMailer, type OutgoingMail } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { getContact } from "@/lib/settings";
import { publicSiteUrl } from "@/lib/site-url";

const ONE_HOUR = 60 * 60 * 1000;
/** Par adresse et par heure : le formulaire ne doit pas servir à remplir la boîte de quelqu'un */
const MAX_CONFIRMATIONS = 3;

// Message automatique : les répondeurs d'absence n'y répondent pas
const headers = { "Auto-Submitted": "auto-generated", "X-Auto-Response-Suppress": "All" };

/** `subject` : valeur du formulaire (« form.subjects.<valeur> ») */
type SavedRequest = Omit<ContactRequest, "locale"> & { locale: string };

/**
 * Prévient l'équipe (adresse email des paramètres) et confirme la réception au visiteur.
 * Les emails partent après la réponse : la demande est déjà enregistrée, et un problème de
 * messagerie est noté dans les journaux sans gêner le visiteur.
 */
export function notifyContactRequest(request: SavedRequest) {
  after(async () => {
    try {
      await sendEmails(request);
    } catch (error) {
      // MailError : déjà détaillée dans les journaux par openMailer
      if (!(error instanceof MailError)) console.error("[contact] emails non envoyés :", describeMailError(error));
    }
  });
}

async function sendEmails(saved: SavedRequest) {
  if (!isMailConfigured()) {
    console.warn("[contact] SMTP non configuré : ni alerte ni confirmation envoyées");
    return;
  }

  const locale = saved.locale === "en" ? "en" : "fr";
  const [team, office, teamLabels, visitorLabels] = await Promise.all([
    getContact("fr"),
    getContact(locale),
    getTranslations({ locale: "fr", namespace: "form" }),
    getTranslations({ locale, namespace: "form" }),
  ]);
  const siteUrl = publicSiteUrl();
  const adminPath = saved.kind === "message" ? "/admin/messages" : registrationSections[saved.kind].path;

  const emails: { label: string; mail: OutgoingMail }[] = [
    {
      label: "alerte",
      mail: {
        to: team.email,
        replyTo: saved.email,
        headers,
        ...renderContactAlert(
          { ...saved, locale, subject: teamLabels(`subjects.${saved.subject}`) },
          { address: team.address.join(", "), email: team.email },
          siteUrl && siteUrl + adminPath,
        ),
      },
    },
  ];
  if (rateLimit(`confirmation:${saved.email.toLowerCase()}`, MAX_CONFIRMATIONS, ONE_HOUR).ok) {
    emails.push({
      label: "confirmation",
      mail: {
        to: saved.email,
        replyTo: office.email,
        headers,
        ...renderContactConfirmation(
          { ...saved, locale, subject: visitorLabels(`subjects.${saved.subject}`) },
          { address: office.address.join(", "), email: office.email, phone: office.phones[0] },
        ),
      },
    });
  }

  const mailer = await openMailer();
  try {
    const results = await Promise.allSettled(emails.map(({ mail }) => mailer.send(mail)));
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(`[contact] ${emails[index].label} non envoyée :`, describeMailError(result.reason));
      }
    });
  } finally {
    mailer.close();
  }
}
