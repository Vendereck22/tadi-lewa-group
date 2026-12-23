import { emailFont, emailParagraph, escapeHtml, renderEmailLayout, type EmailContact } from "@/lib/email-layout";

export type BadgeEmail = {
  locale: "fr" | "en";
  fair: string;
  dates: string;
  name: string;
  company: string | null;
  number: number;
  /** Code écrit sous le QR */
  code: string;
  /** Identifiant de l'image jointe */
  qrCid: string;
};

const texts = {
  fr: {
    subject: (number: number, fair: string) => `Inscription confirmée, table ${number} : ${fair}`,
    hello: "Bonjour",
    intro: (number: number) =>
      `Votre inscription est confirmée et la table ${number} vous est réservée. Voici votre badge pour la foire :`,
    table: "Table",
    code: "Code",
    help: "Montrez ce code à l'entrée, sur votre téléphone ou imprimé. Il est personnel : ne le partagez pas.",
    qr: "Code QR de votre badge",
  },
  en: {
    subject: (number: number, fair: string) => `Registration confirmed, table ${number}: ${fair}`,
    hello: "Hello",
    intro: (number: number) =>
      `Your registration is confirmed and table ${number} is reserved for you. Here is your badge for the fair:`,
    table: "Table",
    code: "Code",
    help: "Show this code at the entrance, on your phone or printed. It is personal: please do not share it.",
    qr: "QR code of your badge",
  },
};

export function renderBadgeEmail(badge: BadgeEmail, contact: EmailContact) {
  const t = texts[badge.locale];
  const subject = t.subject(badge.number, badge.fair);
  const intro = t.intro(badge.number);
  const line = (style: string, text: string) => `<div style="${emailFont}${style}">${escapeHtml(text)}</div>`;

  const content = `${emailParagraph(`${t.hello} ${escapeHtml(badge.name)},`)}
${emailParagraph(intro)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;background:#eef4fd;">
<tr><td align="center" style="padding:26px 20px;">
${line("font-size:18px;line-height:26px;font-weight:bold;color:#0a2a66;", badge.fair)}
${line("font-size:14px;line-height:22px;color:#42506e;", badge.dates)}
<img src="cid:${badge.qrCid}" width="220" height="220" alt="${escapeHtml(t.qr)}" style="display:block;margin:18px auto 8px;border:0;">
${line("font-size:15px;line-height:22px;letter-spacing:1px;color:#0a2a66;", `${t.code} ${badge.code}`)}
${line("margin-top:16px;font-size:30px;line-height:38px;font-weight:bold;color:#0a2a66;", `${t.table} ${badge.number}`)}
${line("font-size:16px;line-height:24px;font-weight:bold;color:#24324f;", badge.name)}
${badge.company ? line("font-size:15px;line-height:22px;color:#42506e;", badge.company) : ""}
</td></tr>
</table>
${emailParagraph(t.help)}`;

  const text = [
    `${t.hello} ${badge.name},`,
    intro,
    [badge.fair, badge.dates, `${t.table} ${badge.number}`, badge.company, `${t.code} ${badge.code}`].filter(Boolean).join("\n"),
    t.help,
    "--",
    `TADI LEWA GROUP\n${contact.address}\n${contact.email}`,
  ].join("\n\n");

  return { subject, html: renderEmailLayout({ locale: badge.locale, subject, content, contact }), text };
}
