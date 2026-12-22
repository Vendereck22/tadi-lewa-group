import { Handshake, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { PartnerList } from "@/components/admin/partners/partner-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { deletePartner, movePartner, setPartnerVisibility } from "@/lib/actions/admin-partners";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { getAdminPartners } from "@/lib/admin/partners-data";

const item = getAdminNavItem("/admin/partenaires");

export const metadata: Metadata = { title: item.label };

export default async function AdminPartnersPage() {
  await requireAdmin();
  const partners = await getAdminPartners();

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          <Button asChild>
            <Link href="/admin/partenaires/nouveau">
              <Plus /> Ajouter un partenaire
            </Link>
          </Button>
        }
      />
      <div className="mt-8">
        {partners.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Handshake />
              </EmptyMedia>
              <EmptyTitle>Aucun partenaire</EmptyTitle>
              <EmptyDescription>La section Partenaires est masquée sur le site tant qu&apos;elle est vide.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <PartnerList
            items={partners}
            onVisibilityChange={setPartnerVisibility}
            onMove={movePartner}
            onDelete={deletePartner}
          />
        )}
      </div>
    </>
  );
}
