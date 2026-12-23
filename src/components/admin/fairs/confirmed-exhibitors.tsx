"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  describeStep,
  ExhibitorDialog,
  type ExhibitorActions,
  type ExhibitorRow,
} from "@/components/admin/fairs/exhibitor-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fairsPath, isConfirmedByEmail, newFairHref, type FairExhibitor, type FairPlan } from "@/lib/admin/fairs";
import { registrationSections } from "@/lib/admin/registrations";
import { cn, normalize } from "@/lib/utils";

type Props = {
  /** Foires dont on donne les tables, de la plus proche à la plus lointaine */
  fairs: FairPlan[];
  /** Exposants confirmés sans table dans ces foires */
  waiting: FairExhibitor[];
  /** Exposant à ouvrir avec la page (lien « Donner une table » de son inscription) */
  placing?: string;
  /** Liste d'une seule foire : son nom n'est pas répété à chaque ligne */
  single?: boolean;
  /** Les réglages SMTP sont remplis */
  mailReady: boolean;
  /** Le code QR de l'email ouvre la page du badge */
  opensSite: boolean;
  actions: ExhibitorActions;
};

/** Au-delà, un champ de recherche apparaît */
const SEARCH_FROM = 9;

/** Exposants confirmés : un clic ouvre la fiche pour choisir la foire et la table, puis envoyer la confirmation. */
export function ConfirmedExhibitors({ fairs, waiting, placing, single = false, ...dialog }: Props) {
  // Ce qui reste à faire d'abord
  const placed = fairs.flatMap((fair) =>
    fair.tables.map((table): ExhibitorRow => ({ exhibitor: table.exhibitor, placed: { fair, table } })),
  );
  const isDone = (row: ExhibitorRow) => row.placed !== undefined && isConfirmedByEmail(row.placed.table);
  const toSend = placed.filter((row) => !isDone(row));
  const rows: ExhibitorRow[] = [...toSend, ...waiting.map((exhibitor) => ({ exhibitor })), ...placed.filter(isDone)];

  // `opening` change à chaque ouverture : la fiche repart à zéro
  const [shown, setShown] = useState<{ exhibitorId: string; fairId?: string; opening: number }>({
    exhibitorId: placing ?? "",
    opening: 0,
  });
  const [open, setOpen] = useState(placing !== undefined);
  const [query, setQuery] = useState("");

  // Relu à chaque actualisation : la fiche passe à l'email dès que la table est donnée
  const candidates = rows.filter(({ exhibitor }) => exhibitor.id === shown.exhibitorId);
  const current = candidates.find((row) => row.placed?.fair.id === shown.fairId) ?? candidates[0];

  const search = normalize(query.trim());
  const found = rows.filter(({ exhibitor: { name, company } }) => normalize(`${name} ${company ?? ""}`).includes(search));

  function show(row: ExhibitorRow) {
    setShown(({ opening }) => ({ exhibitorId: row.exhibitor.id, fairId: row.placed?.fair.id, opening: opening + 1 }));
    setOpen(true);
  }

  function changeOpen(next: boolean) {
    setOpen(next);
    // Recharger la page ne doit pas rouvrir la fiche
    if (!next && placing) window.history.replaceState(null, "", fairsPath);
  }

  return (
    <section className="rounded-2xl bg-card p-5 shadow-card sm:p-6 dark:bg-secondary/60">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-xl font-bold">
            Exposants confirmés <span className="text-muted-foreground tabular-nums">({rows.length})</span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {fairs.length > 0
              ? `Tables à donner : ${waiting.length} · Emails à envoyer : ${toSend.length}`
              : "Pour donner les tables, créez d'abord la foire : son nom, ses dates et son nombre de tables."}
          </p>
        </div>
        {fairs.length === 0 && (
          <Button asChild>
            <Link href={newFairHref()}>
              <Plus /> Créer la foire
            </Link>
          </Button>
        )}
      </div>

      {rows.length >= SEARCH_FROM && (
        <Input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher un exposant…"
          aria-label="Rechercher un exposant"
          className="mt-4 h-10 bg-background sm:max-w-xs"
        />
      )}

      {rows.length === 0 ? (
        <p className="mt-4 text-muted-foreground">
          Un exposant apparaît ici dès que son inscription passe au statut « Confirmé ».{" "}
          <Link
            href={registrationSections.exposant.path}
            className="font-medium text-brand underline-offset-4 hover:underline"
          >
            Voir les exposants
          </Link>
        </p>
      ) : found.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">Aucun exposant trouvé.</p>
      ) : (
        <div className="@container -mx-3 mt-4">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="rounded-l-xl">Exposant</TableHead>
                {!single && <TableHead className="hidden @2xl:table-cell">Foire</TableHead>}
                <TableHead className="hidden w-20 @lg:table-cell">Table</TableHead>
                <TableHead className="hidden @3xl:table-cell">Étape</TableHead>
                <TableHead className="rounded-r-xl">
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {found.map((row) => {
                const { exhibitor } = row;
                const table = row.placed?.table;
                const fairName = row.placed?.fair.name;
                const done = isDone(row);
                return (
                  <TableRow key={table?.id ?? exhibitor.id} className="relative">
                    <TableCell className="min-w-0 rounded-l-xl whitespace-normal">
                      {/* Toute la ligne ouvre la fiche */}
                      <button
                        type="button"
                        onClick={() => show(row)}
                        className="text-left font-semibold break-words outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                      >
                        {exhibitor.name}
                      </button>
                      {exhibitor.company && <p className="text-xs break-words text-muted-foreground">{exhibitor.company}</p>}
                      {table && (
                        <p className="mt-1 text-xs font-semibold break-words tabular-nums @2xl:hidden">
                          <span className="@lg:hidden">Table {table.number}</span>
                          {!single && (
                            <>
                              <span className="@lg:hidden"> · </span>
                              {fairName}
                            </>
                          )}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground @3xl:hidden">{describeStep(row)}</p>
                    </TableCell>
                    {!single && <TableCell className="hidden break-words @2xl:table-cell">{fairName ?? "–"}</TableCell>}
                    <TableCell className="hidden font-semibold tabular-nums @lg:table-cell">{table?.number ?? "–"}</TableCell>
                    <TableCell className="hidden @3xl:table-cell">
                      <Badge variant="secondary" className={cn(done && "bg-muted text-muted-foreground")}>
                        {describeStep(row)}
                      </Badge>
                    </TableCell>
                    <TableCell className="rounded-r-xl text-right">
                      {/* Repère visuel : le clic est pris par la ligne */}
                      <span
                        aria-hidden="true"
                        className={buttonVariants({ variant: done ? "ghost" : table ? "default" : "secondary", size: "sm" })}
                      >
                        {done ? "Modifier" : table ? "Confirmer" : "Donner une table"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {current && (
        <ExhibitorDialog
          key={shown.opening}
          {...dialog}
          row={current}
          fairs={fairs}
          open={open}
          onOpenChange={changeOpen}
          onPlaced={(fairId) => setShown((previous) => ({ ...previous, fairId }))}
        />
      )}
    </section>
  );
}
