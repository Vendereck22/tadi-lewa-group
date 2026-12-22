"use client";

import { MoreHorizontal, Trash2, UserCheck, UserX } from "lucide-react";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { MessageComposer, type ComposerProps } from "@/components/admin/newsletter/message-composer";
import { RecipientsBar } from "@/components/admin/newsletter/recipients-bar";
import { useRecipients, type SelectAll } from "@/components/admin/newsletter/use-recipients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { audiences, subscriberStatusLabels, type SubscriberItem } from "@/lib/admin/newsletter";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { cn } from "@/lib/utils";

type Props = {
  items: SubscriberItem[];
  /** Abonnés inscrits de la liste filtrée, toutes pages confondues */
  selectable: number;
  onSelectAll: SelectAll;
  onStatusChange: (id: string, status: string) => Promise<AdminActionResult>;
  onDelete: (id: string) => Promise<AdminActionResult>;
  composer: Omit<ComposerProps, "open" | "onOpenChange" | "recipients" | "onSent">;
  /** Affiché à la place du tableau quand la liste est vide */
  empty: ReactNode;
};

export function SubscribersTable({ items, selectable, onSelectAll, onStatusChange, onDelete, composer, empty }: Props) {
  const recipients = useRecipients(onSelectAll);
  const { selected, toggle, stateOf, clear } = recipients;
  const [toDelete, setToDelete] = useState<SubscriberItem | null>(null);
  const [composing, setComposing] = useState(false);
  const [pending, startTransition] = useTransition();

  const onPage = items.filter((item) => item.status === "ACTIF").map((item) => item.id);

  function run(item: SubscriberItem, action: () => Promise<AdminActionResult>, successMessage: string) {
    startTransition(async () => {
      const result = await action();
      setToDelete(null);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toggle([item.id], false);
      toast.success(successMessage, { description: item.email });
    });
  }

  return (
    <>
      <RecipientsBar
        recipients={recipients}
        selectable={selectable}
        word={audiences.ABONNES.word}
        onWrite={() => setComposing(true)}
      />

      {items.length === 0 ? (
        empty
      ) : (
        <div className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-11 rounded-l-xl pl-4">
                  <Checkbox
                    checked={stateOf(onPage)}
                    disabled={onPage.length === 0}
                    onCheckedChange={(checked) => toggle(onPage, checked === true)}
                    aria-label="Cocher toute la page"
                    className="block"
                  />
                </TableHead>
                <TableHead>Adresse email</TableHead>
                <TableHead className="hidden md:table-cell">Langue</TableHead>
                <TableHead className="hidden lg:table-cell">Inscription</TableHead>
                <TableHead className="hidden sm:table-cell">Statut</TableHead>
                <TableHead className="w-12 rounded-r-xl">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => {
                const active = item.status === "ACTIF";
                const checked = selected.has(item.id);
                return (
                  <TableRow key={item.id} data-state={checked ? "selected" : undefined}>
                    <TableCell className="rounded-l-xl pl-4">
                      <Checkbox
                        id={`abonne-${item.id}`}
                        checked={checked}
                        disabled={!active}
                        onCheckedChange={(next) => toggle([item.id], next === true)}
                        aria-label={active ? `Cocher ${item.email}` : `${item.email} : désinscrit, ne reçoit plus de message`}
                        className="block"
                      />
                    </TableCell>
                    <TableCell className="min-w-0">
                      <label
                        htmlFor={`abonne-${item.id}`}
                        className={cn("font-medium break-all", active ? "cursor-pointer" : "text-muted-foreground")}
                      >
                        {item.email}
                      </label>
                      <p className="mt-0.5 text-xs text-muted-foreground lg:hidden">
                        {!active && <span className="sm:hidden">{subscriberStatusLabels[item.status]} · </span>}
                        <span className="md:hidden">{item.language} · </span>
                        {item.subscribedAt}
                      </p>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{item.language}</TableCell>
                    <TableCell className="hidden whitespace-nowrap text-muted-foreground lg:table-cell">
                      {item.subscribedAt}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge variant="secondary" className={cn(!active && "bg-muted text-muted-foreground")}>
                        {subscriberStatusLabels[item.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="rounded-r-xl pl-0">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" disabled={pending} aria-label={`Actions pour ${item.email}`}>
                            <MoreHorizontal />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl">
                          <DropdownMenuItem
                            onSelect={() =>
                              run(
                                item,
                                () => onStatusChange(item.id, active ? "DESINSCRIT" : "ACTIF"),
                                active ? "Désinscription enregistrée" : "Réinscription enregistrée",
                              )
                            }
                          >
                            {active ? <UserX /> : <UserCheck />}
                            {active ? "Désinscrire" : "Réinscrire"}
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(item)}>
                            <Trash2 /> Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <MessageComposer
        {...composer}
        open={composing}
        onOpenChange={setComposing}
        recipients={selected}
        onSent={clear}
      />

      <DeleteDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Supprimer cette adresse ?"
        text={`${toDelete?.email ?? ""} sera effacée de la base de données. Cette action est définitive.`}
        pending={pending}
        onConfirm={() => toDelete && run(toDelete, () => onDelete(toDelete.id), "Adresse supprimée")}
      />
    </>
  );
}
