"use client";

import {
  CalendarDays,
  ExternalLink,
  EyeOff,
  MoreHorizontal,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Send,
  Star,
  StarOff,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { NewsCategoryBadge, NewsFeaturedBadge, NewsStatusBadge } from "@/components/admin/news/news-badges";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatAdminDate, newsCategoryLabels, type AdminNews } from "@/lib/admin/news";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { newsCategories } from "@/lib/data/news";
import { normalize } from "@/lib/utils";

type StatusFilter = "tous" | AdminNews["status"];

// Plus récentes d'abord ; les actualités sans date (projets à venir) en tête
function byDateDesc(a: AdminNews, b: AdminNews) {
  if (a.date === b.date) return 0;
  if (!a.date) return -1;
  if (!b.date) return 1;
  return b.date.localeCompare(a.date);
}

type ListProps = {
  items: AdminNews[];
  onStatusChange: (id: string, status: AdminNews["status"]) => Promise<AdminActionResult>;
  onFeaturedChange: (id: string, featured: boolean) => Promise<AdminActionResult>;
  onDelete: (id: string) => Promise<AdminActionResult>;
};

type ActionsProps = Pick<ListProps, "onStatusChange" | "onFeaturedChange"> & {
  item: AdminNews;
  onDelete: () => void;
};

function NewsActions({ item, onStatusChange, onFeaturedChange, onDelete }: ActionsProps) {
  const [pending, startTransition] = useTransition();
  const published = item.status === "publie";

  function run(action: () => Promise<AdminActionResult>, successMessage: string) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(successMessage, { description: item.titleFr });
      else toast.error(result.error);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" disabled={pending} aria-label={`Actions pour « ${item.titleFr} »`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-xl">
        <DropdownMenuItem asChild>
          <Link href={`/admin/actualites/${item.id}`}>
            <Pencil /> Modifier
          </Link>
        </DropdownMenuItem>
        {published && (
          <DropdownMenuItem asChild>
            <Link href="/actualites" target="_blank" rel="noopener">
              <ExternalLink /> Voir sur le site
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() =>
            run(
              () => onFeaturedChange(item.id, !item.featured),
              item.featured ? "Retirée de la une" : "Mise à la une",
            )
          }
        >
          {item.featured ? <StarOff /> : <Star />}
          {item.featured ? "Retirer de la une" : "Mettre à la une"}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() =>
            run(
              () => onStatusChange(item.id, published ? "brouillon" : "publie"),
              published ? "Repassée en brouillon" : "Actualité publiée",
            )
          }
        >
          {published ? <EyeOff /> : <Send />}
          {published ? "Repasser en brouillon" : "Publier"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 /> Supprimer
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Thumbnail({ src, className }: { src: string; className: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-lg bg-muted ${className}`}>
      {src && <Image src={src} alt="" fill sizes="96px" className="object-cover" />}
    </div>
  );
}

export function NewsList({ items, onStatusChange, onFeaturedChange, onDelete }: ListProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("toutes");
  const [status, setStatus] = useState<StatusFilter>("tous");
  const [toDelete, setToDelete] = useState<AdminNews | null>(null);
  const [deleting, startDeleting] = useTransition();

  const counts = {
    tous: items.length,
    publie: items.filter((item) => item.status === "publie").length,
    brouillon: items.filter((item) => item.status === "brouillon").length,
  };

  const search = normalize(query.trim());
  const visible = items
    .filter((item) => status === "tous" || item.status === status)
    .filter((item) => category === "toutes" || item.category === category)
    .filter((item) => !search || normalize(`${item.titleFr} ${item.titleEn} ${item.excerptFr}`).includes(search))
    .sort(byDateDesc);

  const filtered = search !== "" || category !== "toutes" || status !== "tous";

  const actions = { onStatusChange, onFeaturedChange };

  function resetFilters() {
    setQuery("");
    setCategory("toutes");
    setStatus("tous");
  }

  function confirmDelete() {
    if (!toDelete) return;
    startDeleting(async () => {
      const result = await onDelete(toDelete.id);
      setToDelete(null);
      if (result.ok) toast.success("Actualité supprimée", { description: toDelete.titleFr });
      else toast.error(result.error);
    });
  }

  return (
    <div className="mt-8 flex flex-col gap-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={status} onValueChange={(value) => setStatus(value as StatusFilter)}>
          <TabsList aria-label="Filtrer par statut">
            <TabsTrigger value="tous">Toutes ({counts.tous})</TabsTrigger>
            <TabsTrigger value="publie">Publiées ({counts.publie})</TabsTrigger>
            <TabsTrigger value="brouillon">Brouillons ({counts.brouillon})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative sm:w-72">
            <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher une actualité…"
              aria-label="Rechercher une actualité"
              className="h-10 bg-background pl-9"
            />
          </div>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger aria-label="Filtrer par catégorie" className="w-full bg-background data-[size=default]:h-10 sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="toutes">Toutes les catégories</SelectItem>
              {newsCategories.map((value) => (
                <SelectItem key={value} value={value}>
                  {newsCategoryLabels[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty className="rounded-2xl border border-dashed bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Newspaper />
            </EmptyMedia>
            <EmptyTitle>{filtered ? "Aucun résultat" : "Aucune actualité"}</EmptyTitle>
            <EmptyDescription>
              {filtered
                ? "Aucune actualité ne correspond à ces filtres."
                : "Publiez votre première actualité pour la voir apparaître sur le site."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {filtered ? (
              <Button variant="outline" onClick={resetFilters}>
                Effacer les filtres
              </Button>
            ) : (
              <Button asChild>
                <Link href="/admin/actualites/nouveau">
                  <Plus /> Nouvelle actualité
                </Link>
              </Button>
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl border bg-card md:block">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">Actualité</th>
                  <th scope="col" className="px-4 py-3">Catégorie</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Statut</th>
                  <th scope="col" className="w-14 px-4 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-muted/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-4">
                        <Thumbnail src={item.image} className="h-14 w-20" />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/actualites/${item.id}`}
                            className="line-clamp-1 font-semibold hover:text-brand hover:underline"
                          >
                            {item.titleFr}
                          </Link>
                          <p className="mt-0.5 line-clamp-1 text-muted-foreground">{item.excerptFr}</p>
                          {item.featured && <NewsFeaturedBadge />}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <NewsCategoryBadge category={item.category} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{formatAdminDate(item.date)}</td>
                    <td className="px-4 py-3">
                      <NewsStatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <NewsActions {...actions} item={item} onDelete={() => setToDelete(item)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {visible.map((item) => (
              <li key={item.id} className="flex gap-3 rounded-2xl border bg-card p-3">
                <Thumbnail src={item.image} className="size-20" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/admin/actualites/${item.id}`} className="line-clamp-2 font-semibold">
                      {item.titleFr}
                    </Link>
                    <div className="-mt-1 -mr-1">
                      <NewsActions {...actions} item={item} onDelete={() => setToDelete(item)} />
                    </div>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays aria-hidden="true" className="size-3.5" />
                    {formatAdminDate(item.date)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <NewsStatusBadge status={item.status} />
                    <NewsCategoryBadge category={item.category} />
                    {item.featured && <NewsFeaturedBadge />}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <DeleteDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer cette actualité ?"
        text={`« ${toDelete?.titleFr ?? ""} » sera retirée du site, en français et en anglais. Cette action est définitive.`}
        pending={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
