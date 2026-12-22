import { Send } from "lucide-react";
import { notFound } from "next/navigation";
import type { CampaignAudience } from "@/generated/prisma/enums";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { InboxEmpty, InboxPagination } from "@/components/admin/inbox/inbox-footer";
import { CampaignDelivery } from "@/components/admin/newsletter/campaign-delivery";
import { CampaignList } from "@/components/admin/newsletter/campaign-list";
import { MessagePreview } from "@/components/admin/newsletter/message-preview";
import { retryFailures, sendBatch } from "@/lib/actions/admin-newsletter";
import { readInboxFilters, type SearchParams } from "@/lib/admin/inbox";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { audiences } from "@/lib/admin/newsletter";
import { getCampaign, getCampaigns } from "@/lib/admin/newsletter-data";
import { getNewsletterFooter } from "@/lib/admin/newsletter-sending";

// Historique des messages, le même pour les abonnés et les exposants.
// Les pages appellent requireAdmin() avant d'afficher ces vues.

export async function CampaignsView({ audience, params }: { audience: CampaignAudience; params: SearchParams }) {
  const { listPath, campaignsPath, label, description, emptyText } = audiences[audience];
  const { page: requested } = readInboxFilters(params, {});
  const { items, page, pageCount } = await getCampaigns(audience, requested);
  const list = getAdminNavItem(listPath);
  const filters = { query: "", page };

  return (
    <>
      <AdminPageHeader
        item={{ ...list, label: "Messages envoyés", description }}
        eyebrow={list.label}
        back={{ href: listPath, label }}
      />
      <div className="mt-8 flex flex-col gap-5">
        {items.length === 0 ? (
          <InboxEmpty path={campaignsPath} filters={filters} icon={Send} title="Aucun message envoyé" text={emptyText} />
        ) : (
          <CampaignList items={items} />
        )}
        <InboxPagination path={campaignsPath} filters={filters} page={page} pageCount={pageCount} />
      </div>
    </>
  );
}

export async function CampaignView({ audience, id }: { audience: CampaignAudience; id: string }) {
  const { listPath, campaignsPath } = audiences[audience];
  const [campaign, footer] = await Promise.all([getCampaign(audience, id), getNewsletterFooter(audience)]);
  if (!campaign) notFound();
  const list = getAdminNavItem(listPath);

  return (
    <>
      <AdminPageHeader
        item={{ ...list, label: campaign.subject, description: `Le ${campaign.sentAt}, par ${campaign.sentBy}.` }}
        eyebrow={list.label}
        back={{ href: campaignsPath, label: "Messages envoyés" }}
      />
      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <CampaignDelivery campaign={campaign} onRetry={retryFailures} onSendBatch={sendBatch} />
        <MessagePreview message={campaign} footer={footer} />
      </div>
    </>
  );
}
