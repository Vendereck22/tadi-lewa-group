import type { Metadata } from "next";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AboutIntro } from "@/components/sections/about-intro";
import { FounderMessage } from "@/components/sections/founder-message";
import { HistorySection } from "@/components/sections/history-section";
import { MembersSection } from "@/components/sections/members-section";
import { PanelistsGallery } from "@/components/sections/panelists-gallery";
import { PurposeSection } from "@/components/sections/purpose-section";
import { TeamInAction } from "@/components/sections/team-in-action";
import { ValuesCards } from "@/components/sections/values-cards";
import { CtaBand } from "@/components/shared/cta-band";
import { PageHeader } from "@/components/shared/page-header";
import { getGallery } from "@/lib/galleries";
import { getPagePhotos } from "@/lib/page-photos";
import { getContact } from "@/lib/settings";
import { getTeam } from "@/lib/team";

export async function generateMetadata({ params }: PageProps<"/[locale]/a-propos">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about.meta" });
  return { title: t("title"), description: t("description") };
}

export default function AProposPage({ params }: PageProps<"/[locale]/a-propos">) {
  const { locale } = use(params);
  setRequestLocale(locale);
  const [{ founder, members }, panelists, photos, { email }] = use(
    Promise.all([getTeam(locale), getGallery("PANELISTES", locale), getPagePhotos(locale), getContact(locale)]),
  );
  const t = useTranslations("about.header");
  const tCta = useTranslations("cta");
  const tc = useTranslations("common");

  return (
    <main>
      <PageHeader
        crumb={t("crumb")}
        title={
          <>
            {t("titleStart")} <span className="text-brand">{t("titleHighlight")}</span>
          </>
        }
        description={t("description")}
        image={photos.aboutHeader}
      />
      <AboutIntro />
      <PurposeSection />
      <ValuesCards />
      <div id="equipe" className="scroll-mt-20 border-t">
        {founder && <FounderMessage founder={founder} />}
        {members.length > 0 && <MembersSection members={members} />}
        <TeamInAction />
        <CtaBand
          title={tCta("join.title")}
          description={tCta("join.description")}
          ctaLabel={tCta("join.cta")}
          ctaHref={`mailto:${email}?subject=${encodeURIComponent(tCta("join.subject"))}`}
          ctaIcon={Send}
          secondary={{ label: tc("contactUs"), href: "/contact" }}
        />
      </div>
      <PanelistsGallery photos={panelists} />
      <HistorySection />
      <CtaBand title={tCta("about.title")} description={tCta("about.description")} />
    </main>
  );
}
