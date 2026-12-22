import { Plus, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { TeamList } from "@/components/admin/team/team-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { deleteMember, moveTeamMember, setMemberVisibility } from "@/lib/actions/admin-team";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { getAdminTeam } from "@/lib/admin/team-data";

const item = getAdminNavItem("/admin/equipe");

export const metadata: Metadata = { title: item.label };

export default async function AdminTeamPage() {
  await requireAdmin();
  const team = await getAdminTeam();

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          <Button asChild>
            <Link href="/admin/equipe/nouveau">
              <Plus /> Ajouter un membre
            </Link>
          </Button>
        }
      />
      <div className="mt-8">
        {team.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <UserRound />
              </EmptyMedia>
              <EmptyTitle>Aucun membre</EmptyTitle>
              <EmptyDescription>La section Équipe est masquée sur le site tant qu&apos;elle est vide.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <TeamList items={team} onVisibilityChange={setMemberVisibility} onMove={moveTeamMember} onDelete={deleteMember} />
        )}
      </div>
    </>
  );
}
