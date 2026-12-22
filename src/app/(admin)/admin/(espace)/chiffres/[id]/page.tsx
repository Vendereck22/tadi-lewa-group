import { TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StatForm } from "@/components/admin/stats/stat-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { saveStat } from "@/lib/actions/admin-stats";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminStat } from "@/lib/admin/stats-data";

export const metadata: Metadata = { title: "Modifier le chiffre" };

export default async function EditStatPage({ params }: PageProps<"/admin/chiffres/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const item = await getAdminStat(id);

  if (!item) {
    return (
      <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <TrendingUp />
          </EmptyMedia>
          <EmptyTitle>Chiffre introuvable</EmptyTitle>
          <EmptyDescription>Il a peut-être été supprimé.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="secondary">
            <Link href="/admin/chiffres">Retour aux chiffres clés</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return <StatForm key={item.id} item={item} onSave={saveStat} />;
}
