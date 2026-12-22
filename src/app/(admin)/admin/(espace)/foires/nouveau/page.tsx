import type { Metadata } from "next";
import { FairForm } from "@/components/admin/fairs/fair-form";
import { saveFair } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Nouvelle foire" };

export default async function NewFairPage() {
  await requireAdmin();
  return <FairForm onSave={saveFair} />;
}
