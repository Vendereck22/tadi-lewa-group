import { Handshake } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PartnerForm } from "@/components/admin/partners/partner-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { previewLogo, savePartner } from "@/lib/actions/admin-partners";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminPartner } from "@/lib/admin/partners-data";

export const metadata: Metadata = { title: "Modifier le partenaire" };

export default async function EditPartnerPage({ params }: PageProps<"/admin/partenaires/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const item = await getAdminPartner(id);

  if (!item) {
    return (
      <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Handshake />
          </EmptyMedia>
          <EmptyTitle>Partenaire introuvable</EmptyTitle>
          <EmptyDescription>Il a peut-être été supprimé.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="secondary">
            <Link href="/admin/partenaires">Retour aux partenaires</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <PartnerForm
      key={item.id}
      item={item}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onPreview={previewLogo}
      onSave={savePartner}
    />
  );
}
