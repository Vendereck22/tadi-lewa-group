import { UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MemberForm } from "@/components/admin/team/member-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { saveMember } from "@/lib/actions/admin-team";
import { requireAdmin } from "@/lib/admin/auth";
import { getPhotoOptions } from "@/lib/admin/media-data";
import { getAdminMember } from "@/lib/admin/team-data";

export const metadata: Metadata = { title: "Modifier le membre" };

export default async function EditMemberPage({ params }: PageProps<"/admin/equipe/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [item, photos] = await Promise.all([getAdminMember(id), getPhotoOptions()]);

  if (!item) {
    return (
      <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserRound />
          </EmptyMedia>
          <EmptyTitle>Membre introuvable</EmptyTitle>
          <EmptyDescription>Il a peut-être été supprimé.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="secondary">
            <Link href="/admin/equipe">Retour à l&apos;équipe</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <MemberForm
      key={item.id}
      item={item}
      photos={photos}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={saveMember}
    />
  );
}
