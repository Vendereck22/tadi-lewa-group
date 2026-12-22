import { ArrowRight, ClipboardList, ExternalLink, Inbox, Mail, Plus, TrendingUp, Users } from "lucide-react";
import Link from "next/link";
import { activityKinds } from "@/components/admin/admin-activity";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { RequestsChart } from "@/components/admin/requests-chart";
import { Button } from "@/components/ui/button";
import { formatRelative } from "@/lib/admin/activity";
import type { DashboardData } from "@/lib/admin/dashboard-data";
import { adminNav, dashboardItem } from "@/lib/admin/navigation";

const monthName = (month: string) =>
  new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));

function CardTitle({ icon: Icon, title, text, action }: { icon: typeof Mail; title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-brand dark:bg-brand/15">
            <Icon aria-hidden="true" className="size-5" />
          </span>
          <h2 className="text-xl font-bold">{title}</h2>
        </div>
        <p className="mt-2 text-muted-foreground">{text}</p>
      </div>
      {action}
    </div>
  );
}

export function Dashboard({ months, activity, subscribers, pending }: DashboardData) {
  const [previous, current] = months.slice(-2);
  const shortcuts = adminNav.filter((group) => group.label === "Contenus").flatMap((group) => group.items);

  return (
    <div className="flex flex-col gap-8">
      <AdminPageHeader
        item={{ ...dashboardItem, description: "Suivez les demandes, les inscriptions et les contenus du site." }}
        actions={
          <>
            <Button variant="outline" asChild className="bg-background">
              <Link href="/" target="_blank" rel="noopener">
                <ExternalLink /> Voir le site
              </Link>
            </Button>
            <Button asChild>
              <Link href="/admin/actualites/nouveau">
                <Plus /> Nouvelle actualité
              </Link>
            </Button>
          </>
        }
      />

      <section aria-label="Chiffres clés" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Messages ce mois"
          value={current.messages}
          icon={Mail}
          detail={{ value: previous.messages, text: `en ${monthName(previous.month)}` }}
        />
        <AdminStatCard
          label="Inscriptions ce mois"
          value={current.appointments}
          icon={ClipboardList}
          detail={{ value: previous.appointments, text: `en ${monthName(previous.month)}` }}
        />
        <AdminStatCard
          label="Newsletter"
          value={subscribers.total}
          icon={Users}
          detail={{ value: subscribers.lastWeek, text: `${subscribers.lastWeek > 1 ? "inscriptions" : "inscription"} sur 7 jours` }}
        />
        <AdminStatCard
          label="Non traités"
          value={pending.total}
          icon={Inbox}
          detail={{ value: pending.late, text: "depuis plus de 48 h" }}
        />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section className="flex flex-col gap-6 rounded-2xl bg-card p-6 shadow-card sm:p-7 dark:bg-secondary/60">
          <CardTitle
            icon={TrendingUp}
            title="Demandes reçues"
            text="Messages de contact et inscriptions, par mois."
            action={
              <Button variant="secondary" size="sm" asChild className="hidden shrink-0 sm:inline-flex">
                <Link href="/admin/messages">Voir le détail</Link>
              </Button>
            }
          />
          <RequestsChart data={months} />
        </section>

        <section className="rounded-2xl bg-card p-6 shadow-card sm:p-7 dark:bg-secondary/60">
          <CardTitle icon={Inbox} title="Activité récente" text="Dernières demandes et publications." />
          {activity.length === 0 && <p className="mt-6 text-muted-foreground">Aucune activité pour le moment.</p>}
          <ul className="mt-6 flex flex-col gap-6">
            {activity.map((item) => {
              const kind = activityKinds[item.kind];
              const Icon = kind.icon;
              return (
                <li key={item.id}>
                  <Link href={item.href} className="group flex gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-brand dark:bg-brand/15">
                      <Icon aria-hidden="true" className="size-4" />
                      <span className="sr-only">{kind.label}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold break-words group-hover:text-brand">{item.title}</span>
                      <span className="mt-0.5 block text-sm break-words text-muted-foreground">{item.text}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{formatRelative(item.at)}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-labelledby="shortcuts-title">
        <h2 id="shortcuts-title" className="text-xl font-bold">
          Accès rapides
        </h2>
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group flex h-full items-center gap-4 rounded-2xl bg-card p-4 shadow-card transition-shadow hover:shadow-[0_14px_40px_rgba(10,42,102,0.1)] dark:bg-secondary/60"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand dark:bg-brand/15">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading font-bold">{item.label}</span>
                    <span className="block truncate text-sm text-muted-foreground">{item.description}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
