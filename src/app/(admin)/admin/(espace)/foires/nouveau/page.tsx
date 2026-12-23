import type { Metadata } from "next";
import { FairForm } from "@/components/admin/fairs/fair-form";
import { saveFair } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Nouvelle foire" };

export default async function NewFairPage({ searchParams }: PageProps<"/admin/foires/nouveau">) {
  await requireAdmin();
  const { exposant } = await searchParams;
  return <FairForm placing={typeof exposant === "string" ? exposant : undefined} onSave={saveFair} />;
}
