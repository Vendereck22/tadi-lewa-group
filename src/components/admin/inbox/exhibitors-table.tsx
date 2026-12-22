import type { Recipients } from "@/components/admin/newsletter/use-recipients";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { InboxItem } from "@/lib/admin/inbox";
import { telHref } from "@/lib/data/site";
import { cn } from "@/lib/utils";

type Props = {
  items: InboxItem[];
  labels: Record<string, string>;
  recipients: Recipients;
  onOpen: (item: InboxItem) => void;
};

/** Une inscription annulée ne reçoit plus les messages groupés */
const canReceive = (item: InboxItem) => item.status !== "ANNULE";
const tableNumbers = (item: InboxItem) => item.exhibitor?.tables.map((table) => table.number).join(", ");

// Au-dessus du bouton qui couvre la ligne
const link = "relative z-10 underline-offset-4 outline-none hover:underline focus-visible:underline";

function Phone({ item }: { item: InboxItem }) {
  if (!item.phone) return <span className="text-muted-foreground">Non précisé</span>;
  return (
    <a href={telHref(item.phone)} className={cn(link, "whitespace-nowrap tabular-nums")}>
      {item.phone}
    </a>
  );
}

function Email({ item }: { item: InboxItem }) {
  return (
    <a href={`mailto:${encodeURIComponent(item.email)}`} className={cn(link, "break-all")}>
      {item.email}
    </a>
  );
}

/** Les colonnes suivent la largeur du tableau : à l'étroit, le téléphone et l'email passent sous le nom. */
export function ExhibitorsTable({ items, labels, recipients, onOpen }: Props) {
  const { selected, toggle, stateOf } = recipients;
  const onPage = items.filter(canReceive).map((item) => item.id);

  return (
    <div className="@container overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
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
            <TableHead>Nom</TableHead>
            <TableHead className="hidden @5xl:table-cell">Entreprise</TableHead>
            <TableHead className="hidden @xl:table-cell">Téléphone</TableHead>
            <TableHead className="hidden @xl:table-cell">Email</TableHead>
            <TableHead className="hidden @3xl:table-cell">Table</TableHead>
            <TableHead className="hidden @5xl:table-cell">Reçu le</TableHead>
            <TableHead>Statut</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const isNew = item.status === "NOUVEAU";
            const checked = selected.has(item.id);
            return (
              <TableRow key={item.id} data-state={checked ? "selected" : undefined} className="relative">
                <TableCell className="rounded-l-xl pl-4">
                  <Checkbox
                    checked={checked}
                    disabled={!canReceive(item)}
                    onCheckedChange={(next) => toggle([item.id], next === true)}
                    aria-label={canReceive(item) ? `Cocher ${item.name}` : `${item.name} : inscription annulée, ne reçoit plus de message`}
                    className="relative z-10 block"
                  />
                </TableCell>
                <TableCell>
                  {/* Toute la ligne ouvre la fiche */}
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className={cn(
                      "text-left break-words outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50",
                      isNew ? "font-bold" : "font-medium",
                    )}
                  >
                    {item.name}
                  </button>
                  {item.company && (
                    <p className="mt-0.5 text-xs break-words text-muted-foreground @5xl:hidden">{item.company}</p>
                  )}
                  <div className="mt-1.5 flex flex-col items-start gap-1 text-xs @xl:hidden">
                    <Phone item={item} />
                    <Email item={item} />
                  </div>
                  {tableNumbers(item) && (
                    <p className="mt-1 text-xs font-semibold @3xl:hidden">Table {tableNumbers(item)}</p>
                  )}
                </TableCell>
                <TableCell className="hidden break-words @5xl:table-cell">{item.company ?? "–"}</TableCell>
                <TableCell className="hidden @xl:table-cell">
                  <Phone item={item} />
                </TableCell>
                <TableCell className="hidden @xl:table-cell">
                  <Email item={item} />
                </TableCell>
                <TableCell className="hidden font-semibold tabular-nums @3xl:table-cell">{tableNumbers(item) || "–"}</TableCell>
                <TableCell className="hidden whitespace-nowrap text-muted-foreground @5xl:table-cell">
                  {item.receivedAt}
                </TableCell>
                <TableCell className="rounded-r-xl">
                  <Badge variant="secondary" className={cn(!isNew && "bg-muted text-muted-foreground")}>
                    {labels[item.status]}
                  </Badge>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
