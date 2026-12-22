import { Search } from "lucide-react";
import Form from "next/form";
import type { ReactNode } from "react";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { Input } from "@/components/ui/input";
import { inboxHref, type InboxFilters } from "@/lib/admin/inbox";
import { cn } from "@/lib/utils";

type Props<Status extends string> = {
  path: string;
  labels: Record<Status, string>;
  counts: Partial<Record<Status, number>>;
  filters: InboxFilters<Status>;
  searchLabel: string;
  allLabel?: string;
  /** Autres filtres, affichés avant la recherche */
  children?: ReactNode;
};

export function InboxToolbar<Status extends string>({
  path,
  labels,
  counts,
  filters,
  searchLabel,
  allLabel = "Tous",
  children,
}: Props<Status>) {
  const statuses = Object.keys(labels) as Status[];
  const all = statuses.reduce((sum, status) => sum + (counts[status] ?? 0), 0);
  const tabs = [
    { status: undefined, label: allLabel, count: all },
    ...statuses.map((status) => ({ status, label: labels[status], count: counts[status] ?? 0 })),
  ];

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        // Sur une seule ligne quand tous les onglets y tiennent
        children ? "2xl:flex-row 2xl:items-center 2xl:justify-between" : "xl:flex-row xl:items-center xl:justify-between",
      )}
    >
      <FilterTabs
        label="Filtrer la liste"
        tabs={tabs.map(({ status, label, count }) => ({
          href: inboxHref(path, { status, query: filters.query, extra: filters.extra }),
          label,
          count,
          active: status === filters.status,
        }))}
      />
      <div className={cn("grid grid-cols-2 gap-3 sm:flex", !children && "xl:w-64 2xl:w-80")}>
        {children}
        <Form action={path} className={cn("relative col-span-2 flex-1", children && "2xl:w-72 2xl:flex-none")}>
          {filters.status && <input type="hidden" name="statut" value={filters.status.toLowerCase()} />}
          {Object.entries(filters.extra ?? {}).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            key={filters.query}
            type="search"
            name="q"
            defaultValue={filters.query}
            maxLength={100}
            placeholder={`${searchLabel}…`}
            aria-label={searchLabel}
            className="h-10 bg-background pl-9"
          />
        </Form>
      </div>
    </div>
  );
}
