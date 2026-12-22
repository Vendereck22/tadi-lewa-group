import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { InboxItem } from "@/lib/admin/inbox";
import type { ContactProfile } from "@/lib/schemas/contact";
import { cn } from "@/lib/utils";

type Props = {
  items: InboxItem[];
  labels: Record<string, string>;
  /** Rubrique affichée : chacune a ses colonnes (les exposants ont leur propre tableau) */
  section?: ContactProfile;
  onOpen: (item: InboxItem) => void;
};

export function InboxTable({ items, labels, section, onOpen }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-4">Nom</TableHead>
            {section === "partenaire" ? (
              <TableHead className="hidden md:table-cell">Entreprise</TableHead>
            ) : (
              <TableHead className="hidden md:table-cell">Téléphone</TableHead>
            )}
            {section === "partenaire" && <TableHead className="hidden sm:table-cell">Type</TableHead>}
            {section === "autre" && <TableHead className="hidden xl:table-cell">Objet</TableHead>}
            <TableHead className="hidden sm:table-cell lg:hidden xl:table-cell">Reçu le</TableHead>
            <TableHead>Statut</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const isNew = item.status === "NOUVEAU";
            return (
              <TableRow key={item.id} className="relative">
                <TableCell className="rounded-l-xl pl-4">
                  {/* Toute la ligne est cliquable */}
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
                  <p className="mt-0.5 text-xs break-all text-muted-foreground">{item.email}</p>
                  {(item.company || item.phone) && (
                    <p className="mt-0.5 text-xs break-words text-muted-foreground md:hidden">{item.company || item.phone}</p>
                  )}
                </TableCell>
                {section === "partenaire" ? (
                  <TableCell className="hidden break-words md:table-cell">{item.company ?? "–"}</TableCell>
                ) : (
                  <TableCell className="hidden whitespace-nowrap tabular-nums md:table-cell">{item.phone ?? "–"}</TableCell>
                )}
                {section === "partenaire" && <TableCell className="hidden sm:table-cell">{item.subject}</TableCell>}
                {section === "autre" && <TableCell className="hidden xl:table-cell">{item.subject}</TableCell>}
                <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell lg:hidden xl:table-cell">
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
