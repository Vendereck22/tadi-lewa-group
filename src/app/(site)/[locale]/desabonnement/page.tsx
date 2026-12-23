import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { UnsubscribeForm } from "@/components/sections/unsubscribe-form";
import { getContact } from "@/lib/settings";

export async function generateMetadata({ params }: PageProps<"/[locale]/desabonnement">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "unsubscribePage" });
  // L'adresse contient l'identifiant de l'abonné : ni référencement, ni transmission à un autre site
  return { title: t("title"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

/** Page ouverte depuis un email : ni menu ni pied de page */
export default async function UnsubscribePage({ params, searchParams }: PageProps<"/[locale]/desabonnement">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [{ jeton }, { email }] = await Promise.all([searchParams, getContact(locale)]);

  return (
    <main className="container-site flex min-h-svh items-center justify-center py-16">
      <UnsubscribeForm token={typeof jeton === "string" ? jeton : ""} contactEmail={email} />
    </main>
  );
}
