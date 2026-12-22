import type { Metadata } from "next";
import { StatForm } from "@/components/admin/stats/stat-form";
import { saveStat } from "@/lib/actions/admin-stats";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Nouveau chiffre" };

export default async function NewStatPage() {
  await requireAdmin();
  return <StatForm onSave={saveStat} />;
}
