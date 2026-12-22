import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { UnsubscribeForm } from "@/components/sections/unsubscribe-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/desabonnement">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "unsubscribePage" });
  // L'adresse contient l'identifiant de l'abonné : ni référencement, ni transmission à un autre site
  return { title: t("title"), robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function UnsubscribePage({ params, searchParams }: PageProps<"/[locale]/desabonnement">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { jeton } = await searchParams;

  return (
    <main className="container-site flex min-h-[55vh] items-center justify-center py-16 md:py-24">
      <UnsubscribeForm token={typeof jeton === "string" ? jeton : ""} />
    </main>
  );
}
