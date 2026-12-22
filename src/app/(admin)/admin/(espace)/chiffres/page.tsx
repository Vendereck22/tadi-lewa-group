import { Plus, TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { StatList } from "@/components/admin/stats/stat-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { deleteStat, moveStat, setStatVisibility } from "@/lib/actions/admin-stats";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { getAdminStats } from "@/lib/admin/stats-data";

const item = getAdminNavItem("/admin/chiffres");

export const metadata: Metadata = { title: item.label };

export default async function AdminStatsPage() {
  await requireAdmin();
  const stats = await getAdminStats();

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          <Button asChild>
            <Link href="/admin/chiffres/nouveau">
              <Plus /> Ajouter un chiffre
            </Link>
          </Button>
        }
      />
      <div className="mt-8">
        {stats.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <TrendingUp />
              </EmptyMedia>
              <EmptyTitle>Aucun chiffre</EmptyTitle>
              <EmptyDescription>Le bandeau des chiffres est masqué sur le site tant qu&apos;il est vide.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <StatList items={stats} onVisibilityChange={setStatVisibility} onMove={moveStat} onDelete={deleteStat} />
        )}
      </div>
    </>
  );
}
