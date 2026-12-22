"use client";

import { Check, ScanLine, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { BadgeScanner } from "@/components/admin/fairs/badge-scanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatBadgeCode } from "@/lib/admin/badges";
import type { CheckInResult, Entrance, EntranceRow } from "@/lib/admin/entrance";
import { telHref } from "@/lib/data/site";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { cn, normalize } from "@/lib/utils";

type Props = {
  entrance: Entrance;
  onCheckIn: (fairId: string, text: string) => Promise<CheckInResult>;
  onCancel: (arrivalId: string) => Promise<AdminActionResult>;
};

/** Plusieurs personnes peuvent noter les arrivées : la liste se met à jour toute seule. */
const REFRESH_DELAY = 20_000;
const offline = { ok: false as const, error: "Connexion interrompue. Réessayez." };

const filters = { tous: "Tous", arrives: "Arrivés", manquants: "Manquants" };
type Filter = keyof typeof filters;

const matches = ({ arrival }: EntranceRow, filter: Filter) =>
  filter === "tous" || (filter === "arrives") === (arrival !== null);

export function EntranceList({ entrance: { fair, isToday, rows }, onCheckIn, onCancel }: Props) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("tous");
  const [query, setQuery] = useState("");
  const [scanning, setScanning] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!isToday) return;
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_DELAY);
    return () => clearInterval(timer);
  }, [isToday, router]);

  const search = normalize(query.trim());
  // Un petit nombre est un numéro de table : les codes des badges contiennent aussi des chiffres
  const isTable = /^\d{1,3}$/.test(search);
  const visible = rows.filter(
    (row) =>
      matches(row, filter) &&
      (isTable
        ? row.number === Number(search)
        : normalize(`${row.name} ${row.company ?? ""} ${row.code} ${formatBadgeCode(row.code)}`).includes(search)),
  );
  const arrived = rows.filter((row) => row.arrival).length;
  const missing = rows.length - arrived;

  function note(row: EntranceRow) {
    startTransition(async () => {
      const result = await onCheckIn(fair.id, row.code).catch(() => offline);
      if (!result.ok) toast.error(result.error);
      else if (result.already) toast.info(`Déjà noté à ${result.arrival.time}`, { description: row.name });
      else toast.success(`Arrivée notée à ${result.arrival.time}`, { description: row.name });
    });
  }

  function cancel(row: EntranceRow, arrivalId: string) {
    startTransition(async () => {
      const result = await onCancel(arrivalId).catch(() => offline);
      if (result.ok) toast.success("Arrivée annulée", { description: row.name });
      else toast.error(result.error);
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5 shadow-card sm:p-6 dark:bg-secondary/60">
        <div aria-live="polite">
          <p className="font-heading text-3xl font-extrabold tabular-nums">
            {arrived} <span className="text-lg font-bold text-muted-foreground">sur {rows.length}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {arrived > 1 ? "exposants arrivés" : "exposant arrivé"} ·{" "}
            {missing === 0 ? "personne ne manque" : `${missing} ${missing > 1 ? "manquent" : "manque"}`}
          </p>
        </div>
        {isToday && (
          <Button size="lg" className="w-full sm:w-auto" onClick={() => setScanning(true)}>
            <ScanLine /> Scanner un badge
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filtrer la liste" className="flex w-fit gap-1 rounded-lg bg-muted p-1">
          {(Object.keys(filters) as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
                filter === key && "bg-background text-foreground shadow-sm dark:bg-input/60",
              )}
            >
              {filters[key]} ({rows.filter((row) => matches(row, key)).length})
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search aria-hidden="true" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={100}
            placeholder="Nom, table ou code du badge…"
            aria-label="Chercher un nom, une table ou un code de badge"
            className="h-10 bg-background pl-9"
          />
        </div>
      </div>

      <ul className="rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
        {visible.map((row) => (
          <li key={row.id} className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-muted/50 sm:gap-5 sm:px-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary font-heading font-extrabold tabular-nums">
              <span className="sr-only">Table </span>
              {row.number}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium break-words">{row.name}</p>
              {row.company && <p className="text-sm break-words text-muted-foreground">{row.company}</p>}
              {!row.arrival && (
                <a
                  href={row.phone ? telHref(row.phone) : `mailto:${encodeURIComponent(row.email)}`}
                  className="text-sm break-all text-brand underline-offset-4 hover:underline"
                >
                  {row.phone ?? row.email}
                </a>
              )}
            </div>
            {row.arrival ? (
              <div className="flex max-w-[45%] shrink-0 flex-col items-end gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                <div className="flex flex-col items-end">
                  <p className="flex items-center gap-1.5 text-sm font-medium tabular-nums">
                    <Check aria-hidden="true" className="size-4 text-brand" />
                    <span className="sr-only">Arrivé à </span>
                    {row.arrival.time}
                  </p>
                  <p className="text-right text-xs break-words text-muted-foreground">par {row.arrival.notedBy}</p>
                </div>
                {isToday && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    disabled={pending}
                    aria-label={`Annuler l'arrivée de ${row.name}`}
                    onClick={() => row.arrival && cancel(row, row.arrival.id)}
                  >
                    Annuler
                  </Button>
                )}
              </div>
            ) : isToday ? (
              <Button
                variant="secondary"
                size="sm"
                disabled={pending}
                aria-label={`Noter l'arrivée de ${row.name}`}
                onClick={() => note(row)}
              >
                <span className="sm:hidden">Noter</span>
                <span className="hidden sm:inline">Noter l&apos;arrivée</span>
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">Absent</p>
            )}
          </li>
        ))}
        {visible.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-muted-foreground">
            {search ? "Aucun exposant ne correspond." : filter === "manquants" ? "Personne ne manque." : "Aucune arrivée notée."}
          </li>
        )}
      </ul>

      <BadgeScanner open={scanning} onOpenChange={setScanning} onScan={(text) => onCheckIn(fair.id, text)} />
    </>
  );
}
