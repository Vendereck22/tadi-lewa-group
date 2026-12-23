"use client";

import { Mail, Pencil, Phone, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { ExhibitorDetailsDialog } from "@/components/admin/inbox/exhibitor-details-dialog";
import { ExhibitorsTable } from "@/components/admin/inbox/exhibitors-table";
import { InboxTable } from "@/components/admin/inbox/inbox-table";
import { MessageComposer, type ComposerProps } from "@/components/admin/newsletter/message-composer";
import { RecipientsBar } from "@/components/admin/newsletter/recipients-bar";
import { useRecipients, type SelectAll } from "@/components/admin/newsletter/use-recipients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { giveTableHref, tableStatuses } from "@/lib/admin/fairs";
import type { InboxItem } from "@/lib/admin/inbox";
import { audiences } from "@/lib/admin/newsletter";
import { telHref } from "@/lib/data/site";
import { registrationSections, type ExhibitorValues } from "@/lib/admin/registrations";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { contactProfiles, type ContactProfile } from "@/lib/schemas/contact";
import { cn } from "@/lib/utils";

const sectionLabels = Object.fromEntries(
  contactProfiles.map((profile) => [profile, registrationSections[profile].label]),
);

function ChoiceField({
  id,
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: Record<string, string>;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} disabled={disabled} onValueChange={onChange}>
        <SelectTrigger id={id} className="w-full data-[size=default]:h-11">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(options).map(([option, text]) => (
            <SelectItem key={option} value={option}>
              {text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const keepsTables = (status: string) => tableStatuses.some((allowed) => allowed === status);

type Props = {
  items: InboxItem[];
  labels: Record<string, string>;
  /** Cartes avec un extrait du message, ou tableau aligné en colonnes */
  layout?: "cards" | "table";
  /** Statut donné à un nouvel élément dès qu'il est ouvert (ex. « LU ») */
  openedStatus?: string;
  onStatusChange: (id: string, status: string) => Promise<AdminActionResult>;
  /** Inscriptions : la rubrique affichée, et l'action qui range une personne dans une autre */
  section?: ContactProfile;
  onSectionChange?: (id: string, section: ContactProfile) => Promise<AdminActionResult>;
  /** Exposants : corrige le nom, l'entreprise et le téléphone */
  onExhibitorChange?: (id: string, values: ExhibitorValues) => Promise<AdminActionResult>;
  /** Exposants : cases à cocher et message groupé */
  messaging?: {
    selectable: number;
    onSelectAll: SelectAll;
    composer: Omit<ComposerProps, "open" | "onOpenChange" | "recipients" | "onSent">;
  };
  onDelete: (id: string) => Promise<AdminActionResult>;
  /** Affiché à la place de la liste quand elle est vide */
  empty?: ReactNode;
};

export function InboxList({
  items,
  labels,
  layout = "cards",
  openedStatus,
  section,
  onSectionChange,
  onExhibitorChange,
  messaging,
  onStatusChange,
  onDelete,
  empty,
}: Props) {
  const recipients = useRecipients(messaging?.onSelectAll);
  const [composing, setComposing] = useState(false);
  // Copie de l'élément ouvert : il peut quitter la liste filtrée quand son statut change.
  const [selected, setSelected] = useState<InboxItem | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  // Changement qui ferait perdre sa table à l'exposant : il attend une confirmation
  const [held, setHeld] = useState<{ text: string; change: () => void } | null>(null);
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();
  const tables = selected?.exhibitor?.tables ?? [];

  function changeStatus(item: InboxItem, status: string, successMessage?: string) {
    startTransition(async () => {
      const result = await onStatusChange(item.id, status);
      setAsking(false);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setSelected((current) => {
        if (current?.id !== item.id) return current;
        const exhibitor = current.exhibitor && !keepsTables(status) ? { ...current.exhibitor, tables: [] } : current.exhibitor;
        return { ...current, status, exhibitor };
      });
      if (status === "ANNULE") recipients.toggle([item.id], false);
      if (successMessage) toast.success(successMessage, { description: item.name });
    });
  }

  function changeSection(item: InboxItem, next: ContactProfile) {
    if (!onSectionChange) return;
    startTransition(async () => {
      const result = await onSectionChange(item.id, next);
      setAsking(false);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      recipients.toggle([item.id], false);
      toast.success(`Rubrique changée : ${registrationSections[next].label}`, { description: item.name });
    });
  }

  /** Lance le changement, ou demande d'abord si l'exposant doit vraiment perdre sa table */
  function guard(losesTables: boolean, change: () => void) {
    if (!losesTables || !selected || tables.length === 0) {
      change();
      return;
    }
    const list = tables.map((table) => `${table.number} (${table.fair})`).join(", ");
    setHeld({ text: `${selected.name} perdra ${tables.length > 1 ? "ses tables" : "sa table"} : ${list}.`, change });
    setAsking(true);
  }

  function openItem(item: InboxItem) {
    setSelected(item);
    setOpen(true);
    if (openedStatus && item.status === "NOUVEAU") changeStatus(item, openedStatus);
  }

  function confirmDelete() {
    if (!selected) return;
    startTransition(async () => {
      const result = await onDelete(selected.id);
      setConfirming(false);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setOpen(false);
      recipients.toggle([selected.id], false);
      toast.success("Suppression effectuée", { description: selected.name });
    });
  }

  return (
    <>
      {messaging && (
        <RecipientsBar
          recipients={recipients}
          selectable={messaging.selectable}
          word={audiences.EXPOSANTS.word}
          onWrite={() => setComposing(true)}
        />
      )}

      {items.length === 0 ? (
        empty
      ) : messaging ? (
        <ExhibitorsTable items={items} labels={labels} recipients={recipients} onOpen={openItem} />
      ) : layout === "table" ? (
        <InboxTable items={items} labels={labels} section={section} onOpen={openItem} />
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
          {items.map((item) => {
            const isNew = item.status === "NOUVEAU";
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => openItem(item)}
                  className="flex w-full gap-3 rounded-xl px-3 py-4 text-left transition-colors outline-none hover:bg-muted/70 focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:px-4"
                >
                  <span aria-hidden="true" className={cn("mt-2 size-2 shrink-0 rounded-full", isNew && "bg-brand")} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className={cn("truncate", isNew ? "font-bold" : "font-medium")}>{item.name}</span>
                      <span className="text-xs text-muted-foreground">{item.receivedAt}</span>
                    </span>
                    <span className="mt-1 line-clamp-1 text-sm break-all text-muted-foreground">{item.message}</span>
                    <span className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{item.subject}</Badge>
                      <Badge variant="secondary" className={cn(!isNew && "bg-muted text-muted-foreground")}>
                        {labels[item.status]}
                      </Badge>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {messaging && (
        <MessageComposer
          {...messaging.composer}
          open={composing}
          onOpenChange={setComposing}
          recipients={recipients.selected}
          onSent={recipients.clear}
        />
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-lg">
          {selected && (
            <>
              <SheetHeader className="p-6 pr-12">
                <SheetTitle className="text-xl font-bold break-words">{selected.name}</SheetTitle>
                <SheetDescription>Reçu le {selected.receivedAt}</SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-6 px-6 pb-6">
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 text-sm">
                  <dt className="text-muted-foreground">Email</dt>
                  <dd className="font-medium break-all">{selected.email}</dd>
                  {selected.phone && (
                    <>
                      <dt className="text-muted-foreground">Téléphone</dt>
                      <dd className="font-medium">{selected.phone}</dd>
                    </>
                  )}
                  {selected.company !== undefined && (
                    <>
                      <dt className="text-muted-foreground">Entreprise</dt>
                      <dd className="font-medium break-words">{selected.company ?? "Non précisée"}</dd>
                    </>
                  )}
                  <dt className="text-muted-foreground">{section === "partenaire" ? "Type de partenariat" : "Objet"}</dt>
                  <dd className="font-medium">{selected.subject}</dd>
                  {selected.details.map((detail) => (
                    <div key={detail.label} className="contents">
                      <dt className="text-muted-foreground">{detail.label}</dt>
                      <dd className="font-medium break-words">{detail.value}</dd>
                    </div>
                  ))}
                  {selected.exhibitor && (
                    <>
                      <dt className="text-muted-foreground">Table</dt>
                      <dd className="font-medium break-words">
                        {tables.map((table) => (
                          <p key={table.fair + table.number}>
                            {table.number} ({table.fair})
                          </p>
                        ))}
                        {selected.status === "CONFIRME" ? (
                          <Link href={giveTableHref(selected.id)} className="text-brand underline-offset-4 hover:underline">
                            {tables.length > 0 ? "Modifier" : "Donner une table"}
                          </Link>
                        ) : (
                          tables.length === 0 && "Aucune (à donner une fois confirmé)"
                        )}
                      </dd>
                    </>
                  )}
                </dl>
                {selected.exhibitor && onExhibitorChange && (
                  <Button variant="secondary" size="sm" className="-mt-2 w-fit" onClick={() => setEditing(true)}>
                    <Pencil /> Modifier la fiche
                  </Button>
                )}

                <p className="rounded-xl bg-muted p-4 leading-relaxed break-words whitespace-pre-wrap">{selected.message}</p>

                <ChoiceField
                  id="inbox-status"
                  label="Statut"
                  value={selected.status}
                  options={labels}
                  disabled={pending}
                  onChange={(status) =>
                    guard(!keepsTables(status), () => changeStatus(selected, status, "Statut enregistré"))
                  }
                />
                {section && onSectionChange && (
                  <ChoiceField
                    id="inbox-section"
                    label="Rubrique"
                    value={section}
                    options={sectionLabels}
                    disabled={pending}
                    onChange={(next) =>
                      guard(next !== "exposant", () => changeSection(selected, next as ContactProfile))
                    }
                  />
                )}
              </div>

              <SheetFooter className="p-6 pt-0">
                <div className={cn("grid gap-2", selected.phone && "sm:grid-cols-2")}>
                  <Button asChild>
                    <a href={`mailto:${encodeURIComponent(selected.email)}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}>
                      <Mail /> Répondre par email
                    </a>
                  </Button>
                  {selected.phone && (
                    <Button variant="secondary" asChild>
                      <a href={telHref(selected.phone)}>
                        <Phone /> Appeler
                      </a>
                    </Button>
                  )}
                </div>
                <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={() => setConfirming(true)}>
                  <Trash2 /> Supprimer
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      <DeleteDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Supprimer cette demande ?"
        text={`La demande de ${selected?.name ?? ""} sera effacée de la base de données. Cette action est définitive.`}
        pending={pending}
        onConfirm={confirmDelete}
      />

      {selected?.exhibitor && onExhibitorChange && (
        <ExhibitorDetailsDialog
          open={editing}
          onOpenChange={setEditing}
          values={{
            name: selected.name,
            company: selected.company ?? "",
            email: selected.email,
            phone: selected.phone ?? "",
          }}
          onSave={(values) => onExhibitorChange(selected.id, values)}
          onSaved={({ name, company, email, phone }) =>
            setSelected((current) => current && { ...current, name, email, company: company || null, phone: phone || null })
          }
        />
      )}

      <DeleteDialog
        open={asking}
        onOpenChange={setAsking}
        title="Libérer sa table ?"
        text={held?.text ?? ""}
        confirmLabel="Continuer"
        pending={pending}
        onConfirm={() => held?.change()}
      />
    </>
  );
}
