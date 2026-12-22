import { Clock, MapPin, Phone } from "lucide-react";
import { useLocale } from "next-intl";
import { use } from "react";
import { InlineLink } from "@/components/shared/inline-link";
import { telHref } from "@/lib/data/site";
import { getContact } from "@/lib/settings";

export function TopBar() {
  const { shortAddress, shortHours, phones } = use(getContact(useLocale()));
  const [phone] = phones;

  return (
    <div className="bg-brand-deep text-xs text-brand-deep-foreground sm:text-[13px]">
      <div className="container-site flex h-10 items-center justify-between gap-4 sm:gap-6">
        <ul className="flex min-w-0 items-center gap-6">
          <li className="hidden min-w-0 items-center gap-2 md:flex">
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{shortAddress}</span>
          </li>
          <li className="flex min-w-0 items-center gap-2">
            <Clock aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{shortHours}</span>
          </li>
        </ul>
        <InlineLink
          href={telHref(phone)}
          className="shrink-0 gap-2 whitespace-nowrap hover:text-white [&_svg:not([class*='size-'])]:size-3.5"
        >
          <Phone aria-hidden="true" />
          {phone}
        </InlineLink>
      </div>
    </div>
  );
}
