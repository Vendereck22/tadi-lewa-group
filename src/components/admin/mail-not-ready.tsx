import type { ReactNode } from "react";

/** Affiché quand les réglages SMTP ne sont pas remplis */
export function MailNotReady({ children }: { children?: ReactNode }) {
  return (
    <p className="rounded-xl bg-secondary p-4 text-sm leading-relaxed">
      <strong>L&apos;envoi d&apos;emails n&apos;est pas encore configuré.</strong> {children} Remplissez{" "}
      <code>SMTP_USER</code> et <code>SMTP_PASSWORD</code> dans les variables de Vercel, puis redéployez le site. Sur votre
      ordinateur, ces lignes sont dans le fichier <code>.env</code>.
    </p>
  );
}
