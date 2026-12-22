import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { InboxEmpty, InboxPagination } from "@/components/admin/inbox/inbox-footer";
import { InboxList } from "@/components/admin/inbox/inbox-list";
import { InboxToolbar } from "@/components/admin/inbox/inbox-toolbar";
import { deleteMessage, setMessageStatus } from "@/lib/actions/admin-inbox";
import { requireAdmin } from "@/lib/admin/auth";
import { messageStatusLabels, readInboxFilters } from "@/lib/admin/inbox";
import { getMessages } from "@/lib/admin/inbox-data";
import { getAdminNavItem } from "@/lib/admin/navigation";

const path = "/admin/messages";
const item = getAdminNavItem(path);

export const metadata: Metadata = { title: item.label };

export default async function Page({ searchParams }: PageProps<"/admin/messages">) {
  await requireAdmin();
  const filters = readInboxFilters(await searchParams, messageStatusLabels);
  const result = await getMessages(filters);

  return (
    <>
      <AdminPageHeader item={item} />
      <div className="mt-8 flex flex-col gap-5">
        <InboxToolbar
          path={path}
          labels={messageStatusLabels}
          counts={result.counts}
          filters={filters}
          searchLabel="Rechercher un message"
        />
        {result.items.length === 0 ? (
          <InboxEmpty
            path={path}
            filters={filters}
            icon={Mail}
            title="Aucun message"
            text="Les messages envoyés depuis le site apparaîtront ici."
          />
        ) : (
          <InboxList
            items={result.items}
            labels={messageStatusLabels}
            openedStatus="LU"
            onStatusChange={setMessageStatus}
            onDelete={deleteMessage}
          />
        )}
        <InboxPagination path={path} filters={filters} page={result.page} pageCount={result.pageCount} />
      </div>
    </>
  );
}
