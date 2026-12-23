import { ArrowRight, MessageCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { use } from "react";
import { FacebookIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { mapLinks, whatsappHref } from "@/lib/data/site";
import { getContact, getSocialLinks } from "@/lib/settings";

export function ContactAside() {
  const t = useTranslations("contactPage");
  const tc = useTranslations("common");
  const [contact, { facebook }] = use(Promise.all([getContact(useLocale()), getSocialLinks()]));
  const address = contact.address.join(", ");
  const map = mapLinks(contact.map);

  return (
    <div className="flex flex-col gap-6">
      {/* À côté du formulaire, la carte prend la hauteur restante : les deux colonnes finissent ensemble */}
      <Card className="flex-1 gap-0 overflow-hidden rounded-3xl bg-accent py-0 shadow-none">
        <iframe
          src={map.embed}
          title={t("mapTitle", { address })}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/3] w-full border-0 sm:aspect-[2/1] lg:aspect-auto lg:min-h-72 lg:flex-1"
        />
        <div className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between md:p-7">
          <address className="text-sm font-medium text-pretty not-italic">{address}</address>
          <Button asChild className="h-11 w-full px-5 font-semibold has-[>svg]:px-5 sm:w-auto">
            <a href={map.directions} target="_blank" rel="noopener noreferrer">
              {t("directions")}
              <ArrowRight />
              <span className="sr-only"> {t("directionsHint")}</span>
            </a>
          </Button>
        </div>
      </Card>

      {(contact.whatsapp || facebook) && (
        <Card className="gap-5 rounded-3xl border-primary bg-primary p-6 text-primary-foreground shadow-none sm:max-lg:flex-row sm:max-lg:items-center sm:max-lg:justify-between md:p-7">
          <div>
            <h2 className="text-xl font-bold">{t("directTitle")}</h2>
            <p className="mt-2 text-pretty text-primary-foreground/80">{t("directText")}</p>
          </div>
          <div className="grid shrink-0 auto-cols-fr grid-flow-col gap-3">
            {contact.whatsapp && (
              <Button asChild variant="inverse" className="h-11 px-5 font-semibold">
                <a href={whatsappHref(contact.whatsapp)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle />
                  WhatsApp
                  <span className="sr-only"> {tc("newTab")}</span>
                </a>
              </Button>
            )}
            {facebook && (
              <Button
                asChild
                variant="outline"
                className="h-11 border-[1.5px] border-white/70 bg-transparent px-5 font-semibold text-white shadow-none hover:bg-white/10 hover:text-white"
              >
                <a href={facebook} target="_blank" rel="noopener noreferrer">
                  <FacebookIcon />
                  Facebook
                  <span className="sr-only"> {tc("newTab")}</span>
                </a>
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
