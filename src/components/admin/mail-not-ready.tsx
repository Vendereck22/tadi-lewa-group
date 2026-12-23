import type { ReactNode } from "react";

/** Affiché tant que la clé Resend n'est pas remplie */
export function MailNotReady({ children }: { children?: ReactNode }) {
  return (
    <p className="rounded-xl bg-secondary p-4 text-sm leading-relaxed">
      <strong>L&apos;envoi d&apos;emails n&apos;est pas encore configuré.</strong> {children} Remplissez{" "}
      <code>RESEND_API_KEY</code> dans les variables de Vercel, puis redéployez le site. Sur votre ordinateur, cette
      ligne est dans le fichier <code>.env</code>.
    </p>
  );
}
