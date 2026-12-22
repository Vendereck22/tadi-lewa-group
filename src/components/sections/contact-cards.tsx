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
        <InlineLink href={`mailto:${contact.email}`} className="break-all">
          {contact.email}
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
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title}>
            <Card className="h-full gap-0 rounded-3xl p-6 shadow-none md:p-7">
              <IconCircle icon={item.icon} />
              <h2 className="mt-5 text-lg font-bold">{item.title}</h2>
              <div className="mt-2 text-[15px] text-muted-foreground">{item.content}</div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
