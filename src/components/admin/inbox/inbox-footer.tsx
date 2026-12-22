import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { inboxHref, type InboxFilters } from "@/lib/admin/inbox";

export function InboxPagination({
  path,
  filters,
  page,
  pageCount,
}: {
  path: string;
  filters: InboxFilters<string>;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;
  const link = (target: number, label: string) =>
    target < 1 || target > pageCount ? (
      <Button variant="secondary" disabled>
        {label}
      </Button>
    ) : (
      <Button variant="secondary" asChild>
        <Link href={inboxHref(path, { ...filters, page: target })}>{label}</Link>
      </Button>
    );

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4">
      {link(page - 1, "Précédent")}
      <p className="text-sm text-muted-foreground">
        Page {page} sur {pageCount}
      </p>
      {link(page + 1, "Suivant")}
    </nav>
  );
}

export function InboxEmpty({
  path,
  filters,
  icon: Icon,
  title,
  text,
}: {
  path: string;
  filters: InboxFilters<string>;
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  const filtered = filters.status !== undefined || filters.query !== "" || Object.keys(filters.extra ?? {}).length > 0;
  return (
    <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle>{filtered ? "Aucun résultat" : title}</EmptyTitle>
        <EmptyDescription>{filtered ? "Rien ne correspond à ces filtres." : text}</EmptyDescription>
      </EmptyHeader>
      {filtered && (
        <EmptyContent>
          <Button variant="secondary" asChild>
            <Link href={path}>Effacer les filtres</Link>
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}
