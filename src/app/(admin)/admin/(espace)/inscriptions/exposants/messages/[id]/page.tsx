import type { Metadata } from "next";
import { CampaignView } from "@/components/admin/newsletter/campaign-views";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Message envoyé" };
/** Durée laissée à chaque groupe d'emails, en secondes */
export const maxDuration = 60;

export default async function Page({ params }: PageProps<"/admin/inscriptions/exposants/messages/[id]">) {
  await requireAdmin();
  return <CampaignView audience="EXPOSANTS" id={(await params).id} />;
}
