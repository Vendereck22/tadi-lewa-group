import type { Metadata } from "next";
import { Dashboard } from "@/components/admin/dashboard";
import { requireAdmin } from "@/lib/admin/auth";
import { getDashboard } from "@/lib/admin/dashboard-data";

export const metadata: Metadata = { title: "Tableau de bord" };

export default async function AdminDashboardPage() {
  await requireAdmin();
  return <Dashboard {...await getDashboard()} />;
}
