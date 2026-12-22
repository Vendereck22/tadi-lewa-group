import { CalendarDays, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { EntranceCodeCard } from "@/components/admin/fairs/entrance-code-card";
import { FairList } from "@/components/admin/fairs/fair-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { endEntranceCode, generateEntranceCode } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";
import { getEntranceCode } from "@/lib/admin/entrance-code-data";
import { fairsPath } from "@/lib/admin/fairs";
import { getFairs } from "@/lib/admin/fairs-data";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { publicSiteUrl } from "@/lib/site-url";

const item = getAdminNavItem(fairsPath);

export const metadata: Metadata = { title: item.label };

export default async function FairsPage() {
  await requireAdmin();
  const [fairs, entranceCode] = await Promise.all([getFairs(), getEntranceCode()]);
  const create = (
    <Button asChild>
      <Link href={`${fairsPath}/nouveau`}>
        <Plus /> Nouvelle foire
      </Link>
    </Button>
  );

  return (
    <>
      <AdminPageHeader item={item} actions={fairs.length > 0 && create} />
      <div className="mt-8 flex flex-col gap-6">
        {fairs.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CalendarDays />
              </EmptyMedia>
              <EmptyTitle>Aucune foire</EmptyTitle>
              <EmptyDescription>Créez une foire pour donner une table à chaque exposant confirmé.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>{create}</EmptyContent>
          </Empty>
        ) : (
          <>
            <FairList items={fairs} />
            <EntranceCodeCard
              current={entranceCode}
              opensSite={publicSiteUrl() !== null}
              onGenerate={generateEntranceCode}
              onStop={endEntranceCode}
            />
          </>
        )}
      </div>
    </>
  );
}
