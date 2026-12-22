import type { Metadata } from "next";
import { CampaignsView } from "@/components/admin/newsletter/campaign-views";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Messages envoyés" };

export default async function Page({ searchParams }: PageProps<"/admin/newsletter/envois">) {
  await requireAdmin();
  return <CampaignsView audience="ABONNES" params={await searchParams} />;
}
