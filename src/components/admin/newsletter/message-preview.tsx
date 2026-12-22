import { renderNewsletter, type NewsletterFooter, type NewsletterMessage } from "@/lib/newsletter-email";

/** L'email tel qu'il sera reçu. Isolé dans un cadre : ses styles et ses liens n'agissent pas sur l'admin. */
export function MessagePreview({ message, footer }: { message: NewsletterMessage; footer: NewsletterFooter }) {
  return (
    <iframe
      title="Aperçu de l'email"
      sandbox=""
      srcDoc={renderNewsletter(message, footer).html}
      className="h-[60vh] min-h-96 w-full rounded-xl bg-[#eef4fd]"
    />
  );
}
