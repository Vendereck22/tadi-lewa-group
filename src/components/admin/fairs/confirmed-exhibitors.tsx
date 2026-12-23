"use client";

import { Loader2, Mail, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { TablePicker } from "@/components/admin/fairs/table-picker";
import { MailNotReady } from "@/components/admin/mail-not-ready";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SendBadgesResult } from "@/lib/admin/badges";
import {
  fairsPath,
  freeNumbers,
  isConfirmedByEmail,
  type FairExhibitor,
  type FairPlan,
  type GivenTable,
} from "@/lib/admin/fairs";
import { registrationSections } from "@/lib/admin/registrations";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { cn, normalize } from "@/lib/utils";

type Props = {
  /** Foire dont on donne les tables ; null tant qu'aucune n'est à venir */
  fair: FairPlan | null;
  /** Exposants confirmés sans table */
  waiting: FairExhibitor[];
  /** Exposant à placer dès l'ouverture de la page (lien « Donner une table » de sa fiche) */
  placing?: string;
  /** Les réglages SMTP sont remplis */
  mailReady: boolean;
  /** Le code QR de l'email ouvre la page du badge */
  opensSite: boolean;
  onGive: (fairId: string, exhibitorId: string, number: number) => Promise<AdminActionResult>;
  onConfirm: (fairId: string, tableId: string) => Promise<SendBadgesResult>;
};

type Row = { exhibitor: FairExhibitor; table?: GivenTable };

/** Au-delà, un champ de recherche apparaît */
const SEARCH_FROM = 9;

function describeStep({ table }: Row, hasFair: boolean) {
  if (!hasFair) return "En attente d'une foire";
  if (!table) return "Table à donner";
  if (!table.sentAt) return "Email à envoyer";
  // Espaces insécables : la date reste sur une ligne
  return table.outdated ? "Table changée : email à renvoyer" : `Confirmé le ${table.sentAt.replace(/ /g, "\u00a0")}`;
}

/** Exposants confirmés : leur donner une table, puis leur envoyer la confirmation par email. */
export function ConfirmedExhibitors({ fair, waiting, placing, mailReady, opensSite, onGive, onConfirm }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [shownId, setShownId] = useState(placing);
  const [open, setOpen] = useState(() => fair !== null && waiting.some(({ id }) => id === placing));
  const [changing, setChanging] = useState(false);
  const [pending, startTransition] = useTransition();

  // Ce qui reste à faire d'abord
  const tables = fair?.tables ?? [];
  const toSend = tables.filter((table) => !isConfirmedByEmail(table));
  const placed = (table: GivenTable): Row => ({ exhibitor: table.exhibitor, table });
  const rows: Row[] = [
    ...toSend.map(placed),
    ...waiting.map((exhibitor) => ({ exhibitor })),
    ...tables.filter(isConfirmedByEmail).map(placed),
  ];
  const search = normalize(query.trim());
  const found = rows.filter(({ exhibitor: { name, company } }) => normalize(`${name} ${company ?? ""}`).includes(search));

  // Relu à chaque actualisation : la fenêtre passe à l'email dès que la table est donnée
  const shown = rows.find(({ exhibitor }) => exhibitor.id === shownId);
  const table = shown?.table;
  const free = fair ? freeNumbers(fair) : [];

  function show(exhibitor: FairExhibitor) {
    setShownId(exhibitor.id);
    setChanging(false);
    setOpen(true);
  }

  function give(exhibitor: FairExhibitor, number: number) {
    if (!fair) return;
    startTransition(async () => {
      const result = await onGive(fair.id, exhibitor.id, number);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setChanging(false);
      toast.success(`Table ${number} donnée`, { description: exhibitor.name });
    });
  }

  function confirm({ id, number, exhibitor }: GivenTable) {
    if (!fair) return;
    startTransition(async () => {
      const result = await onConfirm(fair.id, id).catch((): SendBadgesResult => {
        router.refresh();
        return { ok: false, error: "Connexion interrompue. Vérifiez si l'email est parti avant de recommencer." };
      });
      if (!result.ok || result.sent.length === 0) {
        toast.error(result.ok ? (result.failures[0]?.reason ?? "Cette table vient d'être libérée.") : result.error);
        return;
      }
      toast.success("Confirmation envoyée", { description: `${exhibitor.name}, table ${number}` });
      // Fermée avec la liste à jour : la ligne n'indique plus « Email à envoyer »
      startTransition(() => setOpen(false));
    });
  }

  return (
    <section className="rounded-2xl bg-card p-5 shadow-card sm:p-6 dark:bg-secondary/60">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-xl font-bold">
            Exposants confirmés <span className="text-muted-foreground tabular-nums">({rows.length})</span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {fair
              ? `${fair.name} · Tables à donner : ${waiting.length} · Emails à envoyer : ${toSend.length}`
              : "Pour donner les tables, créez d'abord la foire : son nom, ses dates et son nombre de tables."}
          </p>
        </div>
        {!fair && (
          <Button asChild>
            <Link href={`${fairsPath}/nouveau`}>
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
                <TableHead className="hidden w-20 @lg:table-cell">Table</TableHead>
                <TableHead className="hidden @2xl:table-cell">Étape</TableHead>
                <TableHead className="rounded-r-xl">
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {found.map((row) => {
                const { exhibitor, table: given } = row;
                const done = given !== undefined && isConfirmedByEmail(given);
                const step = describeStep(row, fair !== null);
                return (
                  <TableRow key={exhibitor.id}>
                    <TableCell className="min-w-0 rounded-l-xl whitespace-normal">
                      <p className="font-semibold break-words">{exhibitor.name}</p>
                      {exhibitor.company && <p className="text-xs break-words text-muted-foreground">{exhibitor.company}</p>}
                      {given && <p className="mt-1 text-xs font-semibold tabular-nums @lg:hidden">Table {given.number}</p>}
                      <p className="mt-0.5 text-xs text-muted-foreground @2xl:hidden">{step}</p>
                    </TableCell>
                    <TableCell className="hidden font-semibold tabular-nums @lg:table-cell">{given?.number ?? "–"}</TableCell>
                    <TableCell className="hidden @2xl:table-cell">
                      <Badge variant="secondary" className={cn(done && "bg-muted text-muted-foreground")}>
                        {step}
                      </Badge>
                    </TableCell>
                    <TableCell className="rounded-r-xl text-right">
                      {fair && (
                        <Button
                          variant={done ? "ghost" : given ? "default" : "secondary"}
                          size="sm"
                          disabled={!given && free.length === 0}
                          onClick={() => show(exhibitor)}
                          aria-label={`${done ? "Voir" : given ? "Confirmer par email" : "Donner une table"} : ${exhibitor.name}`}
                        >
                          {done ? "Voir" : given ? "Confirmer" : "Donner une table"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open && shown !== undefined} onOpenChange={(next) => !pending && setOpen(next)}>
        <DialogContent>
          {shown && (!table || changing) && (
            <>
              <DialogHeader>
                <DialogTitle className="leading-snug break-words">{shown.exhibitor.name}</DialogTitle>
                <DialogDescription>
                  {table ? `Table actuelle : ${table.number}. Choisissez la nouvelle.` : "Choisissez une table libre."}
                </DialogDescription>
              </DialogHeader>
              <TablePicker numbers={free} disabled={pending} onPick={(number) => give(shown.exhibitor, number)} />
              {table && (
                <DialogFooter>
                  <Button variant="outline" disabled={pending} onClick={() => setChanging(false)}>
                    Garder la table {table.number}
                  </Button>
                </DialogFooter>
              )}
            </>
          )}

          {shown && table && !changing && (
            <>
              <DialogHeader>
                <DialogTitle>Table {table.number}</DialogTitle>
                <DialogDescription className="break-words">
                  {[shown.exhibitor.name, shown.exhibitor.company].filter(Boolean).join(" · ")}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 text-sm">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="font-medium break-all">{shown.exhibitor.email}</dd>
                {shown.exhibitor.phone && (
                  <>
                    <dt className="text-muted-foreground">Téléphone</dt>
                    <dd className="font-medium">{shown.exhibitor.phone}</dd>
                  </>
                )}
                <dt className="text-muted-foreground">Étape</dt>
                <dd className="font-medium">{describeStep(shown, true)}</dd>
              </dl>
              {mailReady ? (
                <p className="text-sm leading-relaxed">
                  {isConfirmedByEmail(table)
                    ? "Cet exposant a déjà reçu sa confirmation. Si vous la renvoyez, il la recevra une deuxième fois."
                    : `L'email confirme son inscription, lui indique la table ${table.number} et contient son badge avec le code QR.`}
                </p>
              ) : (
                <MailNotReady />
              )}
              {mailReady && !opensSite && (
                <p className="rounded-xl bg-secondary p-4 text-sm leading-relaxed">
                  <strong>Cette copie du site n&apos;est pas en ligne.</strong> Le code QR envoyé d&apos;ici n&apos;ouvrira pas
                  la page du badge : envoyez plutôt la confirmation depuis l&apos;administration en ligne.
                </p>
              )}
              <DialogFooter>
                <Button
                  variant="outline"
                  disabled={pending || free.length === 0}
                  onClick={() => setChanging(true)}
                >
                  Changer de table
                </Button>
                <Button disabled={pending || !mailReady} onClick={() => confirm(table)}>
                  {pending ? <Loader2 className="animate-spin" /> : <Mail />}
                  {table.sentAt ? "Renvoyer l'email" : "Confirmer par email"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
