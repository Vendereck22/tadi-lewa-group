"use client";

import { useRouter } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { inboxHref } from "@/lib/admin/inbox";
import { languageFilter, newsletterPath, periodFilter, type SubscriberFilters } from "@/lib/admin/newsletter";

const ALL = "tous";
const selects = [
  { ...languageFilter, all: "Toutes langues" },
  { ...periodFilter, all: "Toutes dates" },
];

export function SubscriberFilterSelects({ filters }: { filters: SubscriberFilters }) {
  const router = useRouter();

  function choose(name: string, value: string) {
    const extra = { ...filters.extra };
    if (value === ALL) delete extra[name];
    else extra[name] = value;
    router.push(inboxHref(newsletterPath, { status: filters.status, query: filters.query, extra }), { scroll: false });
  }

  return selects.map(({ name, label, all, options }) => (
    <Select key={name} value={filters.extra?.[name] ?? ALL} onValueChange={(value) => choose(name, value)}>
      <SelectTrigger aria-label={label} className="w-full bg-background data-[size=default]:h-10 sm:w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{all}</SelectItem>
        {Object.entries(options)
          .sort(([a], [b]) => (Number(a) || 0) - (Number(b) || 0))
          .map(([value, text]) => (
            <SelectItem key={value} value={value}>
              {text}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  ));
}
