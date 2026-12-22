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
      <Card className="gap-0 overflow-hidden rounded-3xl bg-accent py-0 shadow-none">
        <iframe
          src={map.embed}
          title={t("mapTitle", { address })}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/3] w-full border-0"
        />
        <div className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <address className="text-sm font-medium not-italic">{address}</address>
          <Button asChild className="shrink-0 font-semibold">
            <a href={map.directions} target="_blank" rel="noopener noreferrer">
              {t("directions")}
              <ArrowRight />
              <span className="sr-only"> {t("directionsHint")}</span>
            </a>
          </Button>
        </div>
      </Card>

      {(contact.whatsapp || facebook) && (
        <Card className="gap-0 rounded-3xl border-primary bg-primary p-7 text-primary-foreground shadow-none">
          <h2 className="text-xl font-bold">{t("directTitle")}</h2>
          <p className="mt-2 text-primary-foreground/80">{t("directText")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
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
