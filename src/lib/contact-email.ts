import { emailFont, emailParagraph, escapeHtml, renderEmailLayout, type EmailContact } from "@/lib/email-layout";
import type { ContactProfile } from "@/lib/schemas/contact";

// Les deux emails qui suivent un envoi du formulaire de contact : l'alerte pour l'équipe, en français,
// et la confirmation pour le visiteur, dans sa langue.

export type ContactRequest = {
  /** Rubrique choisie, ou « message » pour le formulaire de l'accueil */
  kind: ContactProfile | "message";
  name: string;
  company?: string | null;
  phone?: string | null;
  email: string;
  /** Libellé traduit, dans la langue de l'email */
  subject: string;
  /** Jour enregistré à minuit UTC */
  preferredDate?: Date | null;
  message: string;
  locale: "fr" | "en";
};

type Row = [label: string, value: string];

const dayFormat = {
  fr: new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" }),
};

const labelStyle = `padding:6px 12px 6px 0;${emailFont}font-size:14px;line-height:22px;color:#42506e;`;
const valueStyle = `padding:6px 0;${emailFont}font-size:15px;line-height:22px;font-weight:bold;color:#24324f;word-break:break-word;`;

const rowsHtml = (rows: Row[]) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;background:#eef4fd;">
<tr><td style="padding:14px 20px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${rows
  .map(
    ([label, value]) =>
      `<tr><td width="38%" valign="top" style="${labelStyle}">${escapeHtml(label)}</td><td valign="top" style="${valueStyle}">${escapeHtml(value)}</td></tr>`,
  )
  .join("\n")}
</table>
</td></tr>
</table>`;

const rowsText = (rows: Row[], locale: ContactRequest["locale"]) =>
  rows.map(([label, value]) => `${label}${locale === "fr" ? " " : ""}: ${value}`).join("\n");

const signature = (contact: EmailContact) => `--\n\nTADI LEWA GROUP\n${contact.address}\n${contact.email}`;

const alertTitles: Record<ContactRequest["kind"], string> = {
  exposant: "Nouvel exposant",
  partenaire: "Nouveau partenaire",
  autre: "Nouvelle demande",
  message: "Nouveau message",
};

/** `adminUrl` : null tant que le site n'est pas en ligne */
export function renderContactAlert(request: ContactRequest, contact: EmailContact, adminUrl: string | null) {
  const { kind, name, company, phone, email, message } = request;
  const subject = `${alertTitles[kind]} : ${company ? `${name} (${company})` : name}`;
  const rows: Row[] = [["Nom", name]];
  if (company) rows.push(["Entreprise", company]);
  rows.push(["Email", email]);
  if (phone) rows.push(["Téléphone", phone]);
  rows.push([kind === "partenaire" ? "Type de partenariat" : "Objet", request.subject]);
  if (request.preferredDate) rows.push(["Date souhaitée", dayFormat.fr.format(request.preferredDate)]);
  rows.push(["Langue", request.locale === "en" ? "Anglais" : "Français"]);

  const help = `Répondez à cet email pour écrire directement à ${name}.`;
  const linkText = "Ouvrir dans l'administration";
  const link =
    adminUrl &&
    `<a href="${escapeHtml(adminUrl)}" style="color:#1a73d9;text-decoration:underline;">${linkText}</a>`;

  const content = [
    rowsHtml(rows),
    emailParagraph(escapeHtml(message).replace(/\r\n?|\n/g, "<br>")),
    emailParagraph(escapeHtml(help)),
    link && emailParagraph(link),
  ];
  const text = [rowsText(rows, "fr"), message, help, adminUrl && `${linkText} : ${adminUrl}`, signature(contact)];

  return {
    subject,
    html: renderEmailLayout({ locale: "fr", subject, content: content.filter(Boolean).join("\n"), contact }),
    text: text.filter(Boolean).join("\n\n"),
  };
}

const texts = {
  fr: {
    hello: "Bonjour",
    subject: {
      exposant: "Nous avons bien reçu votre inscription",
      partenaire: "Nous avons bien reçu votre proposition de partenariat",
      autre: "Nous avons bien reçu votre demande",
      message: "Nous avons bien reçu votre message",
    },
    intro: {
      exposant:
        "Merci de votre inscription comme exposant. Notre équipe l'étudie et vous répond par email. Votre place n'est pas encore réservée : elle le sera quand nous aurons confirmé votre inscription.",
      partenaire: "Merci de votre proposition. Notre équipe l'étudie et vous recontacte au plus vite.",
      autre: "Merci de votre demande. Notre équipe vous recontacte au plus vite.",
      message: "Merci de votre message. Notre équipe vous répond au plus vite.",
    },
    topic: "Objet",
    partnership: "Type de partenariat",
    date: "Date souhaitée",
    toConfirm: "à confirmer",
    help: "Une question ? Répondez à cet email ou appelez-nous au",
    reason:
      "Vous recevez ce message parce que cette adresse a été indiquée dans le formulaire de contact de TADI LEWA GROUP. Si ce n'était pas vous, ignorez-le.",
  },
  en: {
    hello: "Hello",
    subject: {
      exposant: "We have received your registration",
      partenaire: "We have received your partnership proposal",
      autre: "We have received your request",
      message: "We have received your message",
    },
    intro: {
      exposant:
        "Thank you for registering as an exhibitor. Our team is reviewing your registration and will reply by email. Your place is not booked yet: it will be once we have confirmed your registration.",
      partenaire: "Thank you for your proposal. Our team is reviewing it and will contact you as soon as possible.",
      autre: "Thank you for your request. Our team will contact you as soon as possible.",
      message: "Thank you for your message. Our team will reply as soon as possible.",
    },
    topic: "Subject",
    partnership: "Partnership type",
    date: "Preferred date",
    toConfirm: "to be confirmed",
    help: "Any questions? Reply to this email or call us on",
    reason:
      "You are receiving this message because this address was entered in the TADI LEWA GROUP contact form. If it was not you, please ignore it.",
  },
};

/** Lettres, espaces, apostrophes et tirets seulement : ni lien ni numéro */
const PLAIN_NAME = /^[\p{L}\p{M} '’-]{2,80}$/u;

/**
 * N'importe qui peut écrire l'adresse d'un autre dans le formulaire : la confirmation ne reprend donc
 * ni le message ni l'entreprise, et le nom seulement s'il ne contient ni lien ni numéro.
 */
export function renderContactConfirmation(request: ContactRequest, contact: EmailContact & { phone: string }) {
  const { kind, name, locale, preferredDate } = request;
  const t = texts[locale];
  const subject = t.subject[kind];
  const hello = PLAIN_NAME.test(name) ? `${t.hello} ${name},` : `${t.hello},`;
  const rows: Row[] = [[kind === "partenaire" ? t.partnership : t.topic, request.subject]];
  if (preferredDate) rows.push([t.date, `${dayFormat[locale].format(preferredDate)} (${t.toConfirm})`]);
  // Espaces insécables : le numéro reste sur une seule ligne
  const help = `${t.help} ${contact.phone.replace(/ /g, "\u00a0")}.`;

  const content = [
    emailParagraph(escapeHtml(hello)),
    emailParagraph(escapeHtml(t.intro[kind])),
    rowsHtml(rows),
    emailParagraph(escapeHtml(help)),
  ].join("\n");

  return {
    subject,
    html: renderEmailLayout({ locale, subject, content, contact, note: escapeHtml(t.reason) }),
    text: [hello, t.intro[kind], rowsText(rows, locale), help, signature(contact), t.reason].join("\n\n"),
  };
}
