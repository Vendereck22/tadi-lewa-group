import { setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TopBar } from "@/components/layout/top-bar";

/** Habillage des pages du site. Une page qui doit s'afficher seule se range à côté de ce dossier (désabonnement). */
export default async function PagesLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  // À répéter dans chaque layout : sans elle, les pages ne sont plus générées à l'avance
  setRequestLocale(locale);

  return (
    <>
      <TopBar />
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
