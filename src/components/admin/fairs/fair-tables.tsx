"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { FairExhibitor, FairPlan } from "@/lib/admin/fairs";
import { registrationSections } from "@/lib/admin/registrations";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { cn, normalize } from "@/lib/utils";

type Props = {
  fair: FairPlan;
  onGive: (fairId: string, exhibitorId: string, number: number) => Promise<AdminActionResult>;
  onFree: (tableId: string) => Promise<AdminActionResult>;
};

/** Ce que montre la fenêtre : une table libre, une table donnée, ou un exposant à placer */
type Target =
  | { view: "free"; number: number }
  | { view: "taken"; table: FairPlan["tables"][number] }
  | { view: "place"; exhibitor: FairExhibitor; from?: number };

const exposantsPath = registrationSections.exposant.path;
const cardClass = "rounded-2xl bg-card p-5 shadow-card sm:p-6 dark:bg-secondary/60";
const choiceClass =
  "rounded-lg bg-secondary text-secondary-foreground outline-none hover:bg-brand hover:text-white focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50";

function ExhibitorPicker({
  exhibitors,
  disabled,
  onPick,
}: {
  exhibitors: FairExhibitor[];
  disabled: boolean;
  onPick: (exhibitor: FairExhibitor) => void;
}) {
  const [query, setQuery] = useState("");
  const search = normalize(query.trim());
  const found = exhibitors.filter(({ name, company }) => normalize(`${name} ${company ?? ""}`).includes(search));

  if (exhibitors.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Tous les exposants confirmés ont déjà une table. Pour en ajouter, passez une inscription au statut « Confirmé »
        dans la{" "}
        <Link href={exposantsPath} className="font-medium text-brand underline-offset-4 hover:underline">
          liste des exposants
        </Link>
        .
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <Input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Rechercher un exposant…"
        aria-label="Rechercher un exposant"
        className="h-10"
      />
      <ul className="-mx-2 max-h-72 overflow-y-auto">
        {found.map((exhibitor) => (
          <li key={exhibitor.id}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(exhibitor)}
              className="w-full rounded-lg px-2 py-2.5 text-left outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset disabled:opacity-50"
            >
              <span className="block text-sm font-semibold break-words">{exhibitor.name}</span>
              {exhibitor.company && (
                <span className="block text-xs break-words text-muted-foreground">{exhibitor.company}</span>
              )}
            </button>
          </li>
        ))}
        {found.length === 0 && <li className="px-2 py-3 text-sm text-muted-foreground">Aucun exposant trouvé.</li>}
      </ul>
    </div>
  );
}

export function FairTables({ fair, onGive, onFree }: Props) {
  const [target, setTarget] = useState<Target | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const takenByNumber = new Map(fair.tables.map((table) => [table.number, table]));
  const numbers = Array.from({ length: fair.tableCount }, (_, index) => index + 1);
  const freeNumbers = numbers.filter((number) => !takenByNumber.has(number));

  function show(next: Target) {
    setTarget(next);
    setOpen(true);
  }

  function run(action: () => Promise<AdminActionResult>, message: string, description: string) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      toast.success(message, { description });
    });
  }

  const give = (exhibitor: FairExhibitor, number: number) =>
    run(() => onGive(fair.id, exhibitor.id, number), `Table ${number} donnée`, exhibitor.name);

  return (
    <div className="flex flex-col gap-6">
      <section className={cardClass}>
        <h2 className="text-xl font-bold">
          Exposants sans table <span className="text-muted-foreground tabular-nums">({fair.waiting.length})</span>
        </h2>
        {fair.waiting.length === 0 ? (
          <p className="mt-2 text-muted-foreground">
            Seuls les exposants au statut « Confirmé » apparaissent ici.{" "}
            <Link href={exposantsPath} className="font-medium text-brand underline-offset-4 hover:underline">
              Voir les exposants
            </Link>
          </p>
        ) : (
          <ul className="mt-3 max-h-96 overflow-y-auto">
            {fair.waiting.map((exhibitor) => (
              <li key={exhibitor.id} className="flex items-center justify-between gap-4 py-3 pr-1">
                <div className="min-w-0">
                  <p className="font-semibold break-words">{exhibitor.name}</p>
                  <p className="text-sm break-words text-muted-foreground">
                    {exhibitor.company ?? exhibitor.email}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="shrink-0"
                  disabled={freeNumbers.length === 0}
                  onClick={() => show({ view: "place", exhibitor })}
                >
                  Donner une table
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="text-xl font-bold">Tables</h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            {fair.tables.length} sur {fair.tableCount} données
          </p>
        </div>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">
          {numbers.map((number) => {
            const table = takenByNumber.get(number);
            return (
              <li key={number}>
                <button
                  type="button"
                  onClick={() => show(table ? { view: "taken", table } : { view: "free", number })}
                  className={cn(
                    "flex h-full min-h-20 w-full flex-col rounded-xl px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                    table ? "bg-brand/15 hover:bg-brand/25" : "bg-muted/60 text-muted-foreground hover:bg-muted",
                  )}
                >
                  <span className="font-heading text-lg font-extrabold tabular-nums">
                    <span className="sr-only">Table </span>
                    {number}
                  </span>
                  <span className={cn("line-clamp-2 text-sm break-words", table && "font-medium")}>
                    {table ? (table.exhibitor.company ?? table.exhibitor.name) : "Libre"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {target?.view === "free" && (
            <>
              <DialogHeader>
                <DialogTitle>Table {target.number}</DialogTitle>
                <DialogDescription>Choisissez l&apos;exposant à qui la donner.</DialogDescription>
              </DialogHeader>
              <ExhibitorPicker
                exhibitors={fair.waiting}
                disabled={pending}
                onPick={(exhibitor) => give(exhibitor, target.number)}
              />
            </>
          )}

          {target?.view === "place" && (
            <>
              <DialogHeader>
                <DialogTitle className="leading-snug break-words">{target.exhibitor.name}</DialogTitle>
                <DialogDescription>
                  {target.from ? `Table actuelle : ${target.from}. Choisissez la nouvelle.` : "Choisissez une table libre."}
                </DialogDescription>
              </DialogHeader>
              {freeNumbers.length === 0 ? (
                <p className="text-sm text-muted-foreground">Toutes les tables sont données.</p>
              ) : (
                <ul className="-m-1 grid max-h-72 grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-2 overflow-y-auto p-1">
                  {freeNumbers.map((number) => (
                    <li key={number}>
                      <button
                        type="button"
                        disabled={pending}
                        aria-label={`Table ${number}`}
                        onClick={() => give(target.exhibitor, number)}
                        className={cn(choiceClass, "h-11 w-full font-semibold tabular-nums")}
                      >
                        {number}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {target?.view === "taken" && (
            <>
              <DialogHeader>
                <DialogTitle>Table {target.table.number}</DialogTitle>
                <DialogDescription>Donnée à {target.table.exhibitor.name}</DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 text-sm">
                <dt className="text-muted-foreground">Entreprise</dt>
                <dd className="font-medium break-words">{target.table.exhibitor.company ?? "Non précisée"}</dd>
                <dt className="text-muted-foreground">Email</dt>
                <dd className="font-medium break-all">{target.table.exhibitor.email}</dd>
                {target.table.exhibitor.phone && (
                  <>
                    <dt className="text-muted-foreground">Téléphone</dt>
                    <dd className="font-medium">{target.table.exhibitor.phone}</dd>
                  </>
                )}
              </dl>
              <DialogFooter>
                <Button
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  disabled={pending}
                  onClick={() =>
                    run(() => onFree(target.table.id), `Table ${target.table.number} libérée`, target.table.exhibitor.name)
                  }
                >
                  Libérer la table
                </Button>
                <Button
                  disabled={pending || freeNumbers.length === 0}
                  onClick={() => show({ view: "place", exhibitor: target.table.exhibitor, from: target.table.number })}
                >
                  Changer de table
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
