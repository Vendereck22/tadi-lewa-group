import { DoorOpen, IdCard, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { ConfirmedExhibitors } from "@/components/admin/fairs/confirmed-exhibitors";
import { DeleteFairButton } from "@/components/admin/fairs/delete-fair-button";
import { FairNotFound } from "@/components/admin/fairs/fair-not-found";
import { FairTables } from "@/components/admin/fairs/fair-tables";
import { Button } from "@/components/ui/button";
import { deleteFair, freeTable, giveTable, sendConfirmation } from "@/lib/actions/admin-fairs";
import { saveExhibitor } from "@/lib/actions/admin-inbox";
import { requireAdmin } from "@/lib/admin/auth";
import { badgesHref } from "@/lib/admin/badges";
import { entranceHref } from "@/lib/admin/entrance";
import { fairHref, fairsPath } from "@/lib/admin/fairs";
import { getFairPlan } from "@/lib/admin/fairs-data";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { isMailConfigured } from "@/lib/mail";
import { publicSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = { title: "Tables de la foire" };
// Envoi de la confirmation par email (action serveur de cette page)
export const maxDuration = 60;

export default async function FairPage({ params }: PageProps<"/admin/foires/[id]">) {
  await requireAdmin();
  const fair = await getFairPlan((await params).id);
  if (!fair) return <FairNotFound />;

  return (
    <>
      <AdminPageHeader
        item={{ ...getAdminNavItem(fairsPath), label: fair.name, description: `${fair.dates} · ${fair.state}` }}
        eyebrow="Foires et tables"
        back={{ href: fairsPath, label: "Toutes les foires" }}
        actions={
          <>
            <Button asChild>
              <Link href={entranceHref(fair.id)}>
                <DoorOpen /> Entrée
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href={badgesHref(fair.id)}>
                <IdCard /> Badges
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href={`${fairHref(fair.id)}/modifier`}>
                <Pencil /> Modifier
              </Link>
            </Button>
            <DeleteFairButton fair={{ id: fair.id, name: fair.name }} onDelete={deleteFair} />
          </>
        }
      />
      <div className="mt-8 flex flex-col gap-6">
        <ConfirmedExhibitors
          fairs={[fair]}
          waiting={fair.waiting}
          single
          mailReady={isMailConfigured()}
          opensSite={publicSiteUrl() !== null}
          actions={{ give: giveTable, free: freeTable, confirm: sendConfirmation, edit: saveExhibitor }}
        />
        <FairTables fair={fair} onGive={giveTable} onFree={freeTable} />
      </div>
    </>
  );
}
