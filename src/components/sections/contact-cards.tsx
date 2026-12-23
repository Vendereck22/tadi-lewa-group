import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { use } from "react";
import { IconCircle } from "@/components/shared/icon-circle";
import { InlineLink } from "@/components/shared/inline-link";
import { Card } from "@/components/ui/card";
import { telHref } from "@/lib/data/site";
import { getContact } from "@/lib/settings";

type Item = { icon: LucideIcon; title: string; content: React.ReactNode };

export function ContactCards() {
  const t = useTranslations("contactInfo");
  const tp = useTranslations("contactPage");
  const contact = use(getContact(useLocale()));
  // Une adresse trop longue pour la carte passe à la ligne après l'arobase
  const domainStart = contact.email.indexOf("@") + 1;

  const items: Item[] = [
    {
      icon: MapPin,
      title: t("address"),
      content: (
        <address className="not-italic">
          {contact.address.map((line, index) => (
            <span key={index} className="block">
              {line}
            </span>
          ))}
        </address>
      ),
    },
    {
      icon: Phone,
      title: t("phone"),
      content: contact.phones.map((phone) => (
        <InlineLink key={phone} href={telHref(phone)} className="flex whitespace-nowrap">
          {phone}
        </InlineLink>
      )),
    },
    {
      icon: Mail,
      title: t("email"),
      content: (
        <InlineLink href={`mailto:${contact.email}`}>
          <span className="wrap-anywhere">
            {contact.email.slice(0, domainStart)}
            <wbr />
            {contact.email.slice(domainStart)}
          </span>
        </InlineLink>
      ),
    },
    {
      icon: Clock,
      title: t("openingHours"),
      content: contact.hours.map((line, index) => (
        <span key={index} className="block">
          {line}
        </span>
      )),
    },
  ];

  return (
    <section aria-label={tp("cardsLabel")} className="container-site pt-12 md:pt-16">
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title}>
            <Card className="h-full flex-row gap-5 rounded-3xl p-6 shadow-none sm:flex-col md:p-7">
              <IconCircle icon={item.icon} />
              <div className="min-w-0">
                <h2 className="text-lg font-bold">{item.title}</h2>
                <div className="mt-2 text-[15px] text-muted-foreground">{item.content}</div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
