import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LogoImage } from "@/components/shared/logo-image";
import { SectionHeader } from "@/components/shared/section-header";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { appointmentHref } from "@/lib/data/site";
import { getPartners, type Partner } from "@/lib/partners";
import { cn } from "@/lib/utils";

const fadeEdges =
  "[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]";

/** Moins de logos : une ligne qui défile laisserait un vide sur un grand écran */
const MIN_PER_ROW = 10;

// Chargement immédiat : les logos entrent par le côté pendant le défilement.
function PartnerLogo({ partner }: { partner: Partner }) {
  const { logo, logoDark, width, height } = partner;
  const image = { logo, logoDark, width, height, loading: "eager" as const };

  if (partner.nameColor) {
    return (
      <div className="flex h-16 shrink-0 items-center gap-2.5 md:h-20">
        <LogoImage {...image} alt="" className="h-full w-auto" />
        <span
          style={{ "--name-color": partner.nameColor } as React.CSSProperties}
          className="font-heading text-lg font-extrabold tracking-tight text-(--name-color) md:text-xl dark:text-white"
        >
          {partner.name}
        </span>
      </div>
    );
  }

  return (
    <LogoImage
      {...image}
      alt={partner.name}
      sizes="(min-width: 768px) 240px, 192px"
      className="h-16 w-auto shrink-0 md:h-20"
    />
  );
}

/** `duplicate` : copie d'une liste qui défile, hors du parcours au clavier */
function PartnerItem({ partner, duplicate }: { partner: Partner; duplicate?: boolean }) {
  return (
    <li>
      {partner.website ? (
        <a
          href={partner.website}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={duplicate ? -1 : undefined}
          className="block rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <PartnerLogo partner={partner} />
        </a>
      ) : (
        <PartnerLogo partner={partner} />
      )}
    </li>
  );
}

function MarqueeRow({ items, reverse, label }: { items: Partner[]; reverse?: boolean; label?: string }) {
  return (
    <div className={cn("overflow-hidden", fadeEdges)}>
      <div
        className={cn(
          "flex w-max hover:[animation-play-state:paused]",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
      >
        {[0, 1].map((copy) => (
          <ul
            key={copy}
            aria-label={copy === 0 ? label : undefined}
            aria-hidden={copy === 1 ? true : undefined}
            // Liste dupliquée ; padding droit = gap pour que -50 % tombe pile au début de la copie
            className="flex items-center gap-10 pr-10 md:gap-14 md:pr-14"
          >
            {items.map((partner) => (
              <PartnerItem key={partner.id} partner={partner} duplicate={copy === 1} />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export async function PartnersSection() {
  const t = await getTranslations("partnersSection");
  const partners = await getPartners();
  if (partners.length === 0) return null;

  const half = Math.ceil(partners.length / 2);
  const rows = partners.length >= MIN_PER_ROW * 2 ? [partners.slice(0, half), partners.slice(half)] : [partners];
  const scrolls = partners.length >= MIN_PER_ROW;

  return (
    <section aria-labelledby="partenaires-titre" className="py-16 md:py-24">
      <div className="container-site">
        <SectionHeader
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          align="center"
          titleId="partenaires-titre"
        />
      </div>

      {scrolls && (
        <div className="mt-10 space-y-6 md:mt-14 md:space-y-8 motion-reduce:hidden">
          {rows.map((items, index) => (
            <MarqueeRow key={index} items={items} reverse={index === 1} label={t("listLabel")} />
          ))}
        </div>
      )}
      <ul
        aria-label={t("listLabel")}
        className={cn(
          "container-site mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 md:mt-14",
          scrolls && "hidden motion-reduce:flex",
        )}
      >
        {partners.map((partner) => (
          <PartnerItem key={partner.id} partner={partner} />
        ))}
      </ul>

      <div className="container-site mt-10 flex flex-col items-center gap-4 text-center md:mt-14">
        <p className="text-muted-foreground">{t("joinText")}</p>
        <Button asChild size="xl">
          <Link href={appointmentHref}>
            {t("joinCta")}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
