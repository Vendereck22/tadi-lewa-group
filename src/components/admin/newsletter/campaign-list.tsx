import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { plural } from "@/lib/admin/activity";
import { campaignHref, type CampaignItem } from "@/lib/admin/newsletter";

function state({ pending, failed }: CampaignItem) {
  if (pending > 0) return `${pending.toLocaleString("fr-FR")} en attente`;
  return failed > 0 ? plural(failed, "échec") : "Terminé";
}

export function CampaignList({ items }: { items: CampaignItem[] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="pl-4">Objet</TableHead>
            <TableHead className="hidden lg:table-cell">Date</TableHead>
            <TableHead className="hidden md:table-cell">Par</TableHead>
            <TableHead className="text-right">Envoyés</TableHead>
            <TableHead>État</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id} className="relative">
              <TableCell className="rounded-l-xl pl-4">
                {/* Toute la ligne est cliquable */}
                <Link
                  href={campaignHref(item.audience, item.id)}
                  className="font-medium break-words outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  {item.subject}
                </Link>
                <p className="mt-0.5 text-xs text-muted-foreground lg:hidden">{item.sentAt}</p>
              </TableCell>
              <TableCell className="hidden whitespace-nowrap text-muted-foreground lg:table-cell">{item.sentAt}</TableCell>
              <TableCell className="hidden whitespace-nowrap md:table-cell">{item.sentBy}</TableCell>
              <TableCell className="text-right tabular-nums">
                {item.sent.toLocaleString("fr-FR")}/{(item.sent + item.failed + item.pending).toLocaleString("fr-FR")}
              </TableCell>
              <TableCell className="rounded-r-xl">
                <Badge variant="secondary">{state(item)}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
