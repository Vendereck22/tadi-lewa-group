import { DoorOpen, KeyRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { EntranceList } from "@/components/admin/fairs/entrance-list";
import { FairNotFound } from "@/components/admin/fairs/fair-not-found";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { cancelArrival, checkInBadge } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";
import { entranceHref } from "@/lib/admin/entrance";
import { getEntrance } from "@/lib/admin/entrance-data";
import { fairHref, fairsPath } from "@/lib/admin/fairs";
import { getAdminNavItem } from "@/lib/admin/navigation";

export const metadata: Metadata = { title: "Entrée de la foire" };

export default async function EntrancePage({ params, searchParams }: PageProps<"/admin/foires/[id]/entree">) {
  await requireAdmin();
  const [{ id }, { jour }] = await Promise.all([params, searchParams]);
  const entrance = await getEntrance(id, typeof jour === "string" ? jour : undefined);
  if (!entrance) return <FairNotFound />;
  const { fair, days, day, rows } = entrance;

  return (
    <>
      <AdminPageHeader
        item={{ ...getAdminNavItem(fairsPath), label: "Entrée", description: `${fair.name} · ${fair.dates}` }}
        eyebrow="Foires et tables"
        back={{ href: fairHref(fair.id), label: "Tables de la foire" }}
        actions={
          <Button asChild variant="secondary">
            <Link href={`${fairsPath}#code-acces`}>
              <KeyRound /> Code d&apos;accès
            </Link>
          </Button>
        }
      />
      <div className="mt-8 flex flex-col gap-5">
        {days.length === 0 || rows.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <DoorOpen />
              </EmptyMedia>
              <EmptyTitle>{rows.length === 0 ? "Aucun exposant attendu" : "La foire n'a pas commencé"}</EmptyTitle>
              <EmptyDescription>
                {rows.length === 0
                  ? "Les exposants qui ont une table apparaîtront ici."
                  : `Les arrivées se notent pendant la foire : ${fair.dates}.`}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild variant="secondary">
                <Link href={fairHref(fair.id)}>Voir les tables</Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            {days.length > 1 && (
              <FilterTabs
                label="Jour de la foire"
                tabs={days.map((item, index) => ({
                  href: entranceHref(fair.id, index === 0 ? undefined : item.day),
                  label: item.label,
                  active: item.day === day,
                }))}
              />
            )}
            <EntranceList entrance={entrance} onCheckIn={checkInBadge} onCancel={cancelArrival} />
          </>
        )}
      </div>
    </>
  );
}
