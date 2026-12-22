import type { Metadata } from "next";
import { FairForm } from "@/components/admin/fairs/fair-form";
import { FairNotFound } from "@/components/admin/fairs/fair-not-found";
import { saveFair } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";
import { getFairForm } from "@/lib/admin/fairs-data";

export const metadata: Metadata = { title: "Modifier la foire" };

export default async function EditFairPage({ params }: PageProps<"/admin/foires/[id]/modifier">) {
  await requireAdmin();
  const fair = await getFairForm((await params).id);
  return fair ? <FairForm key={fair.id} item={fair} onSave={saveFair} /> : <FairNotFound />;
}
