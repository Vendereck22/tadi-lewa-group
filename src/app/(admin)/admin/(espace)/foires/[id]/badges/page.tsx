import { IdCard } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { BadgeList } from "@/components/admin/fairs/badge-list";
import { FairNotFound } from "@/components/admin/fairs/fair-not-found";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { sendBadges } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";
import { getFairBadges } from "@/lib/admin/badges-data";
import { fairHref, fairsPath } from "@/lib/admin/fairs";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { isMailConfigured } from "@/lib/mail";

export const metadata: Metadata = { title: "Badges" };
// Envoi des emails (action serveur de cette page)
export const maxDuration = 60;

export default async function BadgesPage({ params }: PageProps<"/admin/foires/[id]/badges">) {
  await requireAdmin();
  const data = await getFairBadges((await params).id);
  if (!data) return <FairNotFound />;
  const { fair, badges, opensSite } = data;

  return (
    <>
      <AdminPageHeader
        item={{ ...getAdminNavItem(fairsPath), label: "Badges", description: `${fair.name} · ${fair.dates}` }}
        eyebrow="Foires et tables"
        back={{ href: fairHref(fair.id), label: "Tables de la foire" }}
      />
      <div className="mt-8 flex flex-col gap-5">
        {badges.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IdCard />
              </EmptyMedia>
              <EmptyTitle>Aucun badge</EmptyTitle>
              <EmptyDescription>Un badge est créé dès qu&apos;une table est donnée à un exposant.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild variant="secondary">
                <Link href={fairHref(fair.id)}>Donner une table</Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <BadgeList fair={fair} badges={badges} opensSite={opensSite} mailReady={isMailConfigured()} onSend={sendBadges} />
        )}
      </div>
    </>
  );
}
