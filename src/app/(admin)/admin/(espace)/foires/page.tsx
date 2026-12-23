import { CalendarDays, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { ConfirmedExhibitors } from "@/components/admin/fairs/confirmed-exhibitors";
import { EntranceCodeCard } from "@/components/admin/fairs/entrance-code-card";
import { FairList } from "@/components/admin/fairs/fair-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import {
  endEntranceCode,
  freeTable,
  generateEntranceCode,
  giveTable,
  sendConfirmation,
} from "@/lib/actions/admin-fairs";
import { saveExhibitor } from "@/lib/actions/admin-inbox";
import { requireAdmin } from "@/lib/admin/auth";
import { getEntranceCode } from "@/lib/admin/entrance-code-data";
import { fairsPath, newFairHref } from "@/lib/admin/fairs";
import { getFairPlan, getFairs, getWaitingExhibitors } from "@/lib/admin/fairs-data";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { isMailConfigured } from "@/lib/mail";
import { publicSiteUrl } from "@/lib/site-url";

const item = getAdminNavItem(fairsPath);

export const metadata: Metadata = { title: item.label };
// Envoi de la confirmation par email (action serveur de cette page)
export const maxDuration = 60;

export default async function FairsPage({ searchParams }: PageProps<"/admin/foires">) {
  await requireAdmin();
  const [fairs, entranceCode, { exposant }] = await Promise.all([getFairs(), getEntranceCode(), searchParams]);

  // Foires en cours ou à venir, de la plus proche à la plus lointaine
  const openIds = fairs
    .filter(({ state }) => state !== "Terminée")
    .map(({ id }) => id)
    .reverse();
  const [plans, waiting] = await Promise.all([Promise.all(openIds.map(getFairPlan)), getWaitingExhibitors(openIds)]);
  const opensSite = publicSiteUrl() !== null;

  const create = (
    <Button asChild>
      <Link href={newFairHref()}>
        <Plus /> Nouvelle foire
      </Link>
    </Button>
  );

  return (
    <>
      <AdminPageHeader item={item} actions={fairs.length > 0 && create} />
      <div className="mt-8 flex flex-col gap-6">
        {fairs.length === 0 && waiting.length === 0 ? (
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
          <ConfirmedExhibitors
            fairs={plans.filter((plan) => plan !== null)}
            waiting={waiting}
            placing={typeof exposant === "string" ? exposant : undefined}
            mailReady={isMailConfigured()}
            opensSite={opensSite}
            actions={{ give: giveTable, free: freeTable, confirm: sendConfirmation, edit: saveExhibitor }}
          />
        )}
        {fairs.length > 0 && (
          <>
            <FairList items={fairs} />
            <EntranceCodeCard
              current={entranceCode}
              opensSite={opensSite}
              onGenerate={generateEntranceCode}
              onStop={endEntranceCode}
            />
          </>
        )}
      </div>
    </>
  );
}
