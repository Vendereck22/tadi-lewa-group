import type { Metadata } from "next";
import { CampaignsView } from "@/components/admin/newsletter/campaign-views";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Messages aux exposants" };

export default async function Page({ searchParams }: PageProps<"/admin/inscriptions/exposants/messages">) {
  await requireAdmin();
  return <CampaignsView audience="EXPOSANTS" params={await searchParams} />;
}
