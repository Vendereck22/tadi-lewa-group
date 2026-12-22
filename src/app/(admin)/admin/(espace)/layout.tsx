import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/admin/auth";
import { getNotifications } from "@/lib/admin/dashboard-data";

// Ne protège que le rendu : chaque action serveur doit appeler requireAdmin() elle-même.
export default async function AdminSpaceLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <AdminShell user={{ name: user.name, email: user.email }} notifications={await getNotifications()}>
      {children}
    </AdminShell>
  );
}
