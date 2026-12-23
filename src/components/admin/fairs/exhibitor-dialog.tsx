"use client";

import { Loader2, Mail, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { TablePicker } from "@/components/admin/fairs/table-picker";
import { ExhibitorDetailsDialog } from "@/components/admin/inbox/exhibitor-details-dialog";
import { MailNotReady } from "@/components/admin/mail-not-ready";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SendBadgesResult } from "@/lib/admin/badges";
import {
  freeNumbers,
  isConfirmedByEmail,
  newFairHref,
  type FairExhibitor,
  type FairPlan,
  type GivenTable,
} from "@/lib/admin/fairs";
import type { ExhibitorValues } from "@/lib/admin/registrations";
import type { AdminActionResult } from "@/lib/admin/run-action";

/** Un exposant confirmé et sa table, s'il en a une */
export type ExhibitorRow = { exhibitor: FairExhibitor; placed?: { fair: FairPlan; table: GivenTable } };

export type ExhibitorActions = {
  /** `previousTableId` : table d'une autre foire, libérée en même temps */
  give: (fairId: string, exhibitorId: string, number: number, previousTableId?: string) => Promise<AdminActionResult>;
  free: (tableId: string) => Promise<AdminActionResult>;
  confirm: (fairId: string, tableId: string) => Promise<SendBadgesResult>;
  edit: (exhibitorId: string, values: ExhibitorValues) => Promise<AdminActionResult>;
};

export function describeStep({ placed }: ExhibitorRow) {
  if (!placed) return "Table à donner";
  const { sentAt, outdated } = placed.table;
  if (!sentAt) return "Email à envoyer";
  // Espaces insécables : la date reste sur une ligne
  return outdated ? "Table changée : email à renvoyer" : `Confirmé le ${sentAt.replace(/ /g, "\u00a0")}`;
}

type Props = {
  row: ExhibitorRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** L'exposant vient de recevoir une table dans cette foire */
  onPlaced: (fairId: string) => void;
  /** Foires proposées, de la plus proche à la plus lointaine */
  fairs: FairPlan[];
  mailReady: boolean;
  opensSite: boolean;
  actions: ExhibitorActions;
};

const noticeClass = "rounded-xl bg-secondary p-4 text-sm leading-relaxed";

/** Fiche d'un exposant confirmé : ses informations, sa foire, sa table, puis l'email de confirmation. */
export function ExhibitorDialog({ row, open, onOpenChange, onPlaced, fairs, mailReady, opensSite, actions }: Props) {
  const router = useRouter();
  const { exhibitor, placed } = row;
  const [fairId, setFairId] = useState(placed?.fair.id ?? fairs[0]?.id);
  const [changing, setChanging] = useState(false);
  const [editing, setEditing] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [pending, startTransition] = useTransition();

  // Sans les autres foires où il a déjà une table
  const choices = fairs.filter(
    ({ id, tables }) => id === placed?.fair.id || !tables.some((table) => table.exhibitor.id === exhibitor.id),
  );
  const fair = choices.find(({ id }) => id === fairId) ?? placed?.fair ?? choices[0];
  const moving = placed !== undefined && fair.id !== placed.fair.id;
  const picking = !placed || changing || moving;

  function give(number: number) {
    startTransition(async () => {
      const result = await actions.give(fair.id, exhibitor.id, number, moving ? placed.table.id : undefined);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Table ${number} donnée`, { description: `${exhibitor.name}, ${fair.name}` });
      // Avec la liste à jour, qui contient la nouvelle table
      startTransition(() => {
        onPlaced(fair.id);
        setChanging(false);
      });
    });
  }

  function free({ id, number }: GivenTable) {
    startTransition(async () => {
      const result = await actions.free(id);
      setReleasing(false);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`Table ${number} libérée`, { description: exhibitor.name });
    });
  }

  function confirm({ id, number }: GivenTable) {
    startTransition(async () => {
      const result = await actions.confirm(fair.id, id).catch((): SendBadgesResult => {
        router.refresh();
        return { ok: false, error: "Connexion interrompue. Vérifiez si l'email est parti avant de recommencer." };
      });
      if (!result.ok || result.sent.length === 0) {
        toast.error(result.ok ? (result.failures[0]?.reason ?? "Cette table vient d'être libérée.") : result.error);
        return;
      }
      toast.success("Confirmation envoyée", { description: `${exhibitor.name}, table ${number}` });
      // Fermée avec la liste à jour : la ligne n'indique plus « Email à envoyer »
      startTransition(() => onOpenChange(false));
    });
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
        <DialogContent className="max-h-[92dvh] grid-cols-1 overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="leading-snug break-words">{exhibitor.name}</DialogTitle>
            <DialogDescription className="break-words">{exhibitor.company ?? "Entreprise non précisée"}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-start gap-4">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2.5 text-sm">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium break-all">{exhibitor.email}</dd>
              <dt className="text-muted-foreground">Téléphone</dt>
              <dd className="font-medium">{exhibitor.phone ?? "Non précisé"}</dd>
              <dt className="text-muted-foreground">Étape</dt>
              <dd className="font-medium">{describeStep(row)}</dd>
            </dl>
            <Button variant="secondary" size="sm" disabled={pending} onClick={() => setEditing(true)}>
              <Pencil /> Modifier la fiche
            </Button>
          </div>

          {fair === undefined ? (
            <div className={`${noticeClass} flex flex-col items-start gap-3`}>
              <p>
                <strong>Aucune foire à venir.</strong> Créez-la : vous reviendrez ici pour lui donner sa table.
              </p>
              <Button asChild size="sm">
                <Link href={newFairHref(exhibitor.id)}>
                  <Plus /> Créer la foire
                </Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <Label htmlFor="exhibitor-fair">Foire</Label>
                {choices.length > 1 ? (
                  <Select value={fair.id} disabled={pending} onValueChange={setFairId}>
                    <SelectTrigger id="exhibitor-fair" className="w-full data-[size=default]:h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {choices.map(({ id, name, dates }) => (
                        <SelectItem key={id} value={id}>
                          {name} · {dates}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p id="exhibitor-fair" className="text-sm font-medium">
                    {fair.name} · {fair.dates}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Table</p>
                {picking ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      {moving
                        ? `Choisissez sa table. La table ${placed.table.number} (${placed.fair.name}) sera libérée, et son ancien badge ne marchera plus.`
                        : "Choisissez une table libre."}
                    </p>
                    <TablePicker numbers={freeNumbers(fair)} disabled={pending} onPick={give} />
                    {placed && (
                      <Button
                        variant="outline"
                        className="mt-1 self-start"
                        disabled={pending}
                        onClick={() => {
                          setFairId(placed.fair.id);
                          setChanging(false);
                        }}
                      >
                        Garder la table {placed.table.number}
                      </Button>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-4 rounded-xl bg-secondary py-2.5 pr-2.5 pl-4">
                    <span className="font-heading text-lg font-extrabold tabular-nums">Table {placed.table.number}</span>
                    <span className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        disabled={pending}
                        onClick={() => setReleasing(true)}
                      >
                        Libérer
                      </Button>
                      <Button variant="outline" size="sm" disabled={pending} onClick={() => setChanging(true)}>
                        Changer
                      </Button>
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {placed && !picking && (
            <>
              {mailReady ? (
                <p className="text-sm leading-relaxed">
                  {isConfirmedByEmail(placed.table)
                    ? "Cet exposant a déjà reçu sa confirmation. Si vous la renvoyez, il la recevra une deuxième fois."
                    : `L'email confirme son inscription, lui indique la table ${placed.table.number} et contient son badge avec le code QR.`}
                </p>
              ) : (
                <MailNotReady />
              )}
              {mailReady && !opensSite && (
                <p className={noticeClass}>
                  <strong>Cette copie du site n&apos;est pas en ligne.</strong> Le code QR envoyé d&apos;ici n&apos;ouvrira pas
                  la page du badge : envoyez plutôt la confirmation depuis l&apos;administration en ligne.
                </p>
              )}
              <DialogFooter>
                <Button disabled={pending || !mailReady} onClick={() => confirm(placed.table)}>
                  {pending ? <Loader2 className="animate-spin" /> : <Mail />}
                  {placed.table.sentAt ? "Renvoyer l'email" : "Confirmer par email"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ExhibitorDetailsDialog
        open={editing}
        onOpenChange={setEditing}
        values={{
          name: exhibitor.name,
          company: exhibitor.company ?? "",
          email: exhibitor.email,
          phone: exhibitor.phone ?? "",
        }}
        onSave={(values) => actions.edit(exhibitor.id, values)}
      />

      {placed && (
        <DeleteDialog
          open={releasing}
          onOpenChange={setReleasing}
          title="Libérer sa table ?"
          text={`${exhibitor.name} perdra la table ${placed.table.number} (${placed.fair.name}).${
            placed.table.sentAt ? " Le badge déjà envoyé ne marchera plus." : ""
          }`}
          confirmLabel="Libérer"
          pending={pending}
          onConfirm={() => free(placed.table)}
        />
      )}
    </>
  );
}
