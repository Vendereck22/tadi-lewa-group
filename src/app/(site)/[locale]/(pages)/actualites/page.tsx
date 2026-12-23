import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { NewsList } from "@/components/sections/news-list";
import { NewsletterSection } from "@/components/sections/newsletter-section";
import { FeaturedNewsCard } from "@/components/shared/news-card";
import { PageHeader } from "@/components/shared/page-header";
import { getPublishedNews } from "@/lib/news";

export async function generateMetadata({ params }: PageProps<"/[locale]/actualites">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "newsPage.meta" });
  return { title: t("title"), description: t("description") };
}

export default async function ActualitesPage({ params }: PageProps<"/[locale]/actualites">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("newsPage.header");
  const tn = await getTranslations("news");
  const news = await getPublishedNews(locale);
  const featured = news.find((item) => item.featured);

  return (
    <main>
      <PageHeader
        crumb={t("crumb")}
        title={
          <>
            {t("titleStart")} <span className="text-brand">{t("titleHighlight")}</span>{" "}
            {t("titleEnd")}
          </>
        }
        description={t("description")}
      />

      {featured && (
        <section aria-label={tn("featuredLabel")} className="container-site pt-12 md:pt-16">
          <FeaturedNewsCard item={featured} showFeaturedBadge headingLevel="h2" preload />
        </section>
      )}

      {/* useSearchParams (filtre ?categorie=) impose une limite Suspense pour le rendu statique */}
      <Suspense>
        <NewsList news={news} />
      </Suspense>
      <NewsletterSection />
    </main>
  );
}
