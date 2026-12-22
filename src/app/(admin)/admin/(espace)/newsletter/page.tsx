import { History, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { InboxEmpty, InboxPagination } from "@/components/admin/inbox/inbox-footer";
import { InboxToolbar } from "@/components/admin/inbox/inbox-toolbar";
import { SubscriberFilterSelects } from "@/components/admin/newsletter/subscriber-filters";
import { SubscribersTable } from "@/components/admin/newsletter/subscribers-table";
import { Button } from "@/components/ui/button";
import {
  deleteSubscriber,
  selectRecipients,
  sendBatch,
  sendTestMessage,
  setSubscriberStatus,
  startCampaign,
} from "@/lib/actions/admin-newsletter";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { audiences, newsletterPath, readSubscriberFilters, subscriberStatusLabels } from "@/lib/admin/newsletter";
import { getSubscribers } from "@/lib/admin/newsletter-data";
import { getNewsletterFooter } from "@/lib/admin/newsletter-sending";
import { isMailConfigured } from "@/lib/mail";

const item = getAdminNavItem(newsletterPath);

export const metadata: Metadata = { title: item.label };
/** Durée laissée à chaque groupe d'emails, en secondes */
export const maxDuration = 60;

export default async function Page({ searchParams }: PageProps<"/admin/newsletter">) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const filters = readSubscriberFilters(params);
  const [result, footer] = await Promise.all([getSubscribers(filters), getNewsletterFooter("ABONNES")]);

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          <Button variant="secondary" asChild>
            <Link href={audiences.ABONNES.campaignsPath}>
              <History /> Messages envoyés
            </Link>
          </Button>
        }
      />
      <div className="mt-8 flex flex-col gap-5">
        <InboxToolbar
          path={newsletterPath}
          labels={subscriberStatusLabels}
          counts={result.counts}
          filters={filters}
          searchLabel="Rechercher une adresse"
        >
          <SubscriberFilterSelects filters={filters} />
        </InboxToolbar>
        <SubscribersTable
          items={result.items}
          selectable={result.selectable}
          onSelectAll={selectRecipients.bind(null, "ABONNES", params)}
          onStatusChange={setSubscriberStatus}
          onDelete={deleteSubscriber}
          composer={{
            configured: isMailConfigured(),
            adminEmail: admin.email,
            footer,
            onTest: sendTestMessage.bind(null, "ABONNES"),
            onStart: startCampaign.bind(null, "ABONNES"),
            onSendBatch: sendBatch,
          }}
          empty={
            <InboxEmpty
              path={newsletterPath}
              filters={filters}
              icon={Users}
              title="Aucun abonné"
              text="Les personnes inscrites à la newsletter apparaîtront ici."
            />
          }
        />
        <InboxPagination path={newsletterPath} filters={filters} page={result.page} pageCount={result.pageCount} />
      </div>
    </>
  );
}
