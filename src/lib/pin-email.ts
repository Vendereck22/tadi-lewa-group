import { emailFont, emailParagraph, escapeHtml, renderEmailLayout, type EmailContact } from "@/lib/email-layout";
import { PIN_MINUTES } from "@/lib/admin/pin";

/** Email du code PIN, demandé après le mot de passe pour entrer dans l'administration */
export function renderPinEmail({ name, pin }: { name: string; pin: string }, contact: EmailContact) {
  const title = "Votre code de connexion";
  const hello = `Bonjour ${name},`;
  const intro = "Voici votre code PIN pour entrer dans l'administration du site :";
  const validity = `Il est valable ${PIN_MINUTES} minutes et ne sert qu'une fois.`;
  const warning =
    "Vous n'essayez pas de vous connecter ? Quelqu'un connaît votre mot de passe : ne donnez ce code à personne et changez votre mot de passe.";

  const content = [
    emailParagraph(escapeHtml(hello)),
    emailParagraph(escapeHtml(intro)),
    `<p style="margin:0 0 22px;padding:18px 12px;background:#eef4fd;text-align:center;${emailFont}font-size:34px;line-height:42px;font-weight:bold;letter-spacing:8px;color:#0a2a66;">${pin}</p>`,
    emailParagraph(escapeHtml(validity)),
    emailParagraph(escapeHtml(warning)),
  ].join("\n");

  return {
    // Le code dans l'objet : lisible sans ouvrir l'email, et chaque code a sa propre conversation
    subject: `${pin} : votre code de connexion`,
    html: renderEmailLayout({ locale: "fr", subject: title, content, contact }),
    text: [hello, `${intro} ${pin}`, validity, warning, `--\n\nTADI LEWA GROUP\n${contact.address}\n${contact.email}`].join("\n\n"),
  };
}
