import type { CampaignAudience } from "@/generated/prisma/enums";
import { emailParagraph, escapeHtml, renderEmailLayout, type EmailContact } from "@/lib/email-layout";

// Messages écrits dans l'admin, pour les abonnés de la newsletter ou les exposants.
// Utilisé aussi dans l'admin pour l'aperçu.

export type NewsletterMessage = { subject: string; body: string };

export type NewsletterFooter = EmailContact & {
  audience: CampaignAudience;
  locale: "fr" | "en";
  /** Abonnés seulement. Null tant que le site n'est pas en ligne : ils se désabonnent alors en répondant à l'email */
  unsubscribeUrl: string | null;
};

const texts = {
  fr: {
    reason: {
      ABONNES: "Vous recevez ce message parce que vous êtes abonné(e) à la newsletter de TADI LEWA GROUP.",
      EXPOSANTS: "Vous recevez ce message parce que vous êtes inscrit(e) comme exposant chez TADI LEWA GROUP.",
    },
    reply: "Une question ? Répondez à cet email.",
    unsubscribe: "Se désabonner",
    unsubscribeByEmail: "Pour ne plus le recevoir, répondez « désabonnement » à cet email.",
  },
  en: {
    reason: {
      ABONNES: "You are receiving this message because you subscribed to the TADI LEWA GROUP newsletter.",
      EXPOSANTS: "You are receiving this message because you registered as an exhibitor with TADI LEWA GROUP.",
    },
    reply: "Any questions? Reply to this email.",
    unsubscribe: "Unsubscribe",
    unsubscribeByEmail: "To stop receiving it, reply “unsubscribe” to this email.",
  },
};

/** Texte échappé, avec les adresses web transformées en liens */
function withLinks(text: string) {
  return text
    .split(/(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)»’'])/)
    .map((part, index) =>
      index % 2 === 1
        ? `<a href="${escapeHtml(part)}" style="color:#1a73d9;text-decoration:underline;">${escapeHtml(part)}</a>`
        : escapeHtml(part),
    )
    .join("");
}

/** Une ligne vide sépare deux paragraphes. */
const paragraphs = (body: string) =>
  body
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n{2,}/);

export function renderNewsletter({ subject, body }: NewsletterMessage, footer: NewsletterFooter) {
  const t = texts[footer.locale];
  const { audience, unsubscribeUrl } = footer;
  const reason = t.reason[audience];

  const content = paragraphs(body)
    .map((paragraph) => emailParagraph(withLinks(paragraph).replace(/\n/g, "<br>")))
    .join("\n");
  let help = { html: t.reply, text: t.reply };
  if (audience === "ABONNES") {
    help = unsubscribeUrl
      ? {
          html: `<a href="${escapeHtml(unsubscribeUrl)}" style="color:#42506e;text-decoration:underline;">${t.unsubscribe}</a>`,
          text: `${t.unsubscribe} : ${unsubscribeUrl}`,
        }
      : { html: t.unsubscribeByEmail, text: t.unsubscribeByEmail };
  }

  const html = renderEmailLayout({
    locale: footer.locale,
    subject,
    content,
    contact: footer,
    note: `${reason}<br>\n${help.html}`,
  });

  const text = [
    paragraphs(body).join("\n\n"),
    "--",
    `TADI LEWA GROUP\n${footer.address}\n${footer.email}`,
    `${reason}\n${help.text}`,
  ].join("\n\n");

  return { subject, html, text };
}
