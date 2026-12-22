// Présentation commune aux emails du site (newsletter, badges, formulaire de contact).
// Styles en ligne et tableaux : c'est ce que les messageries affichent correctement.

export const emailFont = "font-family:Arial,Helvetica,sans-serif;";

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => entities[character]);

/** Paragraphe ; `html` est déjà échappé */
export const emailParagraph = (html: string) =>
  `<p style="margin:0 0 18px;${emailFont}font-size:16px;line-height:26px;color:#24324f;">${html}</p>`;

export type EmailContact = {
  /** Adresse postale sur une ligne */
  address: string;
  email: string;
};

type Layout = {
  locale: "fr" | "en";
  subject: string;
  /** HTML déjà échappé */
  content: string;
  contact: EmailContact;
  /** HTML déjà échappé, sous les coordonnées */
  note?: string;
};

export function renderEmailLayout({ locale, subject, content, contact, note }: Layout) {
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#eef4fd;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef4fd;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;">
<tr><td style="background:#0a2a66;padding:22px 32px;${emailFont}font-size:18px;font-weight:bold;letter-spacing:.5px;color:#ffffff;">TADI LEWA GROUP</td></tr>
<tr><td style="padding:32px 32px 14px;">
<h1 style="margin:0 0 20px;${emailFont}font-size:24px;line-height:32px;color:#0a2a66;">${escapeHtml(subject)}</h1>
${content}
</td></tr>
<tr><td style="border-top:1px solid #e3eaf5;padding:20px 32px 26px;${emailFont}font-size:13px;line-height:20px;color:#42506e;">
${escapeHtml(contact.address)}<br>
<a href="mailto:${escapeHtml(contact.email)}" style="color:#42506e;">${escapeHtml(contact.email)}</a>${note ? `<br><br>\n${note}` : ""}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
