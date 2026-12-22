"use client";

import { Loader2, Mail, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeSheet } from "@/components/admin/fairs/badge-sheet";
import { ExhibitorBadge } from "@/components/admin/fairs/exhibitor-badge";
import { useBadgeSending } from "@/components/admin/fairs/use-badge-sending";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { plural } from "@/lib/admin/activity";
import type { BadgeItem, FairBadges, SendBadgesResult } from "@/lib/admin/badges";

type Props = FairBadges & {
  /** Les réglages SMTP sont remplis */
  mailReady: boolean;
  onSend: (fairId: string, tableIds: string[]) => Promise<SendBadgesResult>;
};

const noticeClass = "rounded-2xl bg-secondary p-4 text-sm leading-relaxed";

function emailStatus({ sentAt, outdated }: BadgeItem) {
  if (!sentAt) return "Pas envoyé";
  // Espaces insécables : la date reste sur une ligne
  return outdated ? "À renvoyer : la table a changé" : `Envoyé le ${sentAt.replace(/ /g, "\u00a0")}`;
}

export function BadgeList({ fair, badges, opensSite, mailReady, onSend }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [shown, setShown] = useState<BadgeItem | null>(null);
  const [mailOpen, setMailOpen] = useState(false);
  const { sending, running, send, stop, reset } = useBadgeSending((ids) => onSend(fair.id, ids));

  // Une table libérée entre-temps disparaît aussi de la sélection
  const chosen = badges.filter(({ id }) => selected.has(id));
  const pageState = chosen.length === 0 ? false : chosen.length === badges.length ? true : "indeterminate";
  const alreadySent = chosen.filter(({ sentAt, outdated }) => sentAt && !outdated).length;

  function toggle(ids: string[], checked: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  async function print() {
    // Le logo doit être chargé avant l'ouverture de la fenêtre d'impression
    const images = document.querySelectorAll<HTMLImageElement>(".print-sheet img");
    await Promise.all(Array.from(images, (image) => image.decode().catch(() => undefined)));
    window.print();
  }

  function changeMailOpen(open: boolean) {
    if (running) return;
    setMailOpen(open);
    if (open) reset();
  }

  return (
    <>
      {!opensSite && (
        <p className={noticeClass}>
          <strong>Le site n&apos;est pas encore en ligne.</strong> Pour le moment, le code QR contient seulement le code du
          badge : un téléphone affiche ce code, sans ouvrir de page. Attendez la mise en ligne pour imprimer ou envoyer les
          badges définitifs.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto text-sm font-medium" aria-live="polite">
          {chosen.length === 0
            ? "Cochez les badges à imprimer ou à envoyer."
            : `${plural(chosen.length, "badge")} ${chosen.length > 1 ? "cochés" : "coché"}`}
        </p>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto">
          <Button className="flex-1 sm:flex-none" disabled={chosen.length === 0} onClick={print}>
            <Printer /> Imprimer
          </Button>
          <Button
            variant="secondary"
            className="flex-1 sm:flex-none"
            disabled={chosen.length === 0}
            onClick={() => changeMailOpen(true)}
          >
            <Mail /> Envoyer par email
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-11 rounded-l-xl pl-4">
                <Checkbox
                  checked={pageState}
                  onCheckedChange={(checked) => toggle(badges.map(({ id }) => id), checked === true)}
                  aria-label="Cocher tous les badges"
                  className="block"
                />
              </TableHead>
              <TableHead className="w-16">Table</TableHead>
              <TableHead>Exposant</TableHead>
              <TableHead className="hidden sm:table-cell">Email</TableHead>
              <TableHead className="w-20 rounded-r-xl">
                <span className="sr-only">Aperçu</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {badges.map((badge) => {
              const checked = selected.has(badge.id);
              return (
                <TableRow key={badge.id} data-state={checked ? "selected" : undefined}>
                  <TableCell className="rounded-l-xl pl-4">
                    <Checkbox
                      id={`badge-${badge.id}`}
                      checked={checked}
                      onCheckedChange={(next) => toggle([badge.id], next === true)}
                      aria-label={`Cocher le badge de ${badge.name}`}
                      className="block"
                    />
                  </TableCell>
                  <TableCell className="font-semibold tabular-nums">{badge.number}</TableCell>
                  <TableCell className="min-w-0 whitespace-normal">
                    <label htmlFor={`badge-${badge.id}`} className="cursor-pointer font-medium break-words">
                      {badge.name}
                    </label>
                    {badge.company && <p className="text-xs break-words text-muted-foreground">{badge.company}</p>}
                    <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">{emailStatus(badge)}</p>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">{emailStatus(badge)}</TableCell>
                  <TableCell className="rounded-r-xl text-right">
                    <Button variant="ghost" size="sm" onClick={() => setShown(badge)} aria-label={`Voir le badge de ${badge.name}`}>
                      Voir
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={shown !== null} onOpenChange={(open) => !open && setShown(null)}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Aperçu du badge</DialogTitle>
            <DialogDescription>Format A6 : quatre badges par feuille A4.</DialogDescription>
          </DialogHeader>
          {shown && (
            <div className="overflow-hidden rounded-xl shadow-card">
              <ExhibitorBadge fair={fair} badge={shown} />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={mailOpen} onOpenChange={changeMailOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {!sending
                ? `Envoyer ${plural(chosen.length, "badge")} par email ?`
                : running
                  ? "Envoi en cours"
                  : sending.sent === sending.total
                    ? "Badges envoyés"
                    : "Envoi terminé avec des erreurs"}
            </DialogTitle>
            <DialogDescription>
              {sending
                ? `${sending.sent} sur ${sending.total} ${sending.sent > 1 ? "envoyés" : "envoyé"}`
                : "Chaque exposant reçoit son propre badge, à l'adresse donnée à l'inscription."}
            </DialogDescription>
          </DialogHeader>

          {!sending && !mailReady && (
            <p className="rounded-xl bg-secondary p-4 text-sm leading-relaxed">
              <strong>L&apos;envoi n&apos;est pas encore configuré.</strong> Remplissez les lignes <code>SMTP_…</code> du
              fichier <code>.env</code>, puis relancez le site.
            </p>
          )}
          {!sending && alreadySent > 0 && (
            <p className="text-sm">
              {alreadySent > 1
                ? `${alreadySent} badges ont déjà été envoyés : ces personnes le recevront une deuxième fois.`
                : "1 badge a déjà été envoyé : cette personne le recevra une deuxième fois."}
            </p>
          )}
          {sending?.error && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {sending.error}
            </p>
          )}
          {sending && sending.failures.length > 0 && (
            <ul className="flex max-h-60 flex-col gap-2 overflow-y-auto text-sm">
              {sending.failures.map(({ name, reason }, index) => (
                <li key={index}>
                  <span className="font-medium">{name}</span>
                  <span className="block text-muted-foreground">{reason}</span>
                </li>
              ))}
            </ul>
          )}

          <DialogFooter>
            {running ? (
              <Button variant="outline" onClick={stop}>
                <Loader2 className="animate-spin" /> Arrêter l&apos;envoi
              </Button>
            ) : (
              <>
                <DialogClose asChild>
                  <Button variant="outline">{sending ? "Fermer" : "Annuler"}</Button>
                </DialogClose>
                {!sending && (
                  <Button
                    disabled={!mailReady || chosen.length === 0}
                    onClick={() => send(chosen.map(({ id }) => id)).then(() => router.refresh())}
                  >
                    <Mail /> Envoyer
                  </Button>
                )}
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <BadgeSheet fair={fair} badges={chosen} />
    </>
  );
}
