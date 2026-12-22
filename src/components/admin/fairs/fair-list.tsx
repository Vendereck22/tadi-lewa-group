import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { fairHref, type FairItem } from "@/lib/admin/fairs";

export function FairList({ items }: { items: FairItem[] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-4">Foire</TableHead>
            <TableHead className="hidden md:table-cell">Dates</TableHead>
            <TableHead className="text-right">Tables données</TableHead>
            <TableHead className="hidden sm:table-cell">État</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id} className="relative">
              <TableCell className="rounded-l-xl pl-4">
                {/* Toute la ligne est cliquable */}
                <Link
                  href={fairHref(item.id)}
                  className="font-medium break-words outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground md:hidden">{item.dates}</p>
              </TableCell>
              <TableCell className="hidden whitespace-nowrap text-muted-foreground md:table-cell">{item.dates}</TableCell>
              <TableCell className="text-right tabular-nums">
                {item.takenCount}/{item.tableCount}
              </TableCell>
              <TableCell className="hidden rounded-r-xl sm:table-cell">
                <Badge variant="secondary">{item.state}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
