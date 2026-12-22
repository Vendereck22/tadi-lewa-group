import { History } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { InboxEmpty, InboxPagination } from "@/components/admin/inbox/inbox-footer";
import { InboxList } from "@/components/admin/inbox/inbox-list";
import { InboxToolbar } from "@/components/admin/inbox/inbox-toolbar";
import { Button } from "@/components/ui/button";
import {
  deleteAppointment,
  saveExhibitor,
  setAppointmentProfile,
  setAppointmentStatus,
} from "@/lib/actions/admin-inbox";
import { selectRecipients, sendBatch, sendTestMessage, startCampaign } from "@/lib/actions/admin-newsletter";
import { requireAdmin } from "@/lib/admin/auth";
import { appointmentStatusLabels, readInboxFilters } from "@/lib/admin/inbox";
import { countSelectableExhibitors, getAppointments } from "@/lib/admin/inbox-data";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { audiences } from "@/lib/admin/newsletter";
import { getNewsletterFooter } from "@/lib/admin/newsletter-sending";
import { findRegistrationProfile, registrationSections } from "@/lib/admin/registrations";
import { isMailConfigured } from "@/lib/mail";

type Props = PageProps<"/admin/inscriptions/[rubrique]">;

/** Durée laissée à chaque groupe d'emails, en secondes */
export const maxDuration = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = findRegistrationProfile((await params).rubrique);
  return { title: profile && getAdminNavItem(registrationSections[profile].path).label };
}

export default async function Page({ params, searchParams }: Props) {
  const admin = await requireAdmin();
  const profile = findRegistrationProfile((await params).rubrique);
  if (!profile) notFound();

  const { path, searchLabel, emptyTitle, emptyText } = registrationSections[profile];
  const item = getAdminNavItem(path);
  const query = await searchParams;
  const filters = readInboxFilters(query, appointmentStatusLabels);
  const forExhibitors = profile === "exposant";
  const [result, selectable, footer] = await Promise.all([
    getAppointments(profile, filters),
    forExhibitors ? countSelectableExhibitors(filters) : 0,
    getNewsletterFooter("EXPOSANTS"),
  ]);

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          forExhibitors && (
            <Button variant="secondary" asChild>
              <Link href={audiences.EXPOSANTS.campaignsPath}>
                <History /> Messages envoyés
              </Link>
            </Button>
          )
        }
      />
      <div className="mt-8 flex flex-col gap-5">
        <InboxToolbar
          path={path}
          labels={appointmentStatusLabels}
          counts={result.counts}
          filters={filters}
          searchLabel={searchLabel}
        />
        {/* key : le volet ouvert et les cases cochées ne suivent pas d'une rubrique à l'autre */}
        <InboxList
          key={profile}
          layout="table"
          items={result.items}
          labels={appointmentStatusLabels}
          section={profile}
          onSectionChange={setAppointmentProfile}
          onExhibitorChange={saveExhibitor}
          messaging={
            forExhibitors
              ? {
                  selectable,
                  onSelectAll: selectRecipients.bind(null, "EXPOSANTS", query),
                  composer: {
                    configured: isMailConfigured(),
                    adminEmail: admin.email,
                    footer,
                    onTest: sendTestMessage.bind(null, "EXPOSANTS"),
                    onStart: startCampaign.bind(null, "EXPOSANTS"),
                    onSendBatch: sendBatch,
                  },
                }
              : undefined
          }
          onStatusChange={setAppointmentStatus}
          onDelete={deleteAppointment}
          empty={<InboxEmpty path={path} filters={filters} icon={item.icon} title={emptyTitle} text={emptyText} />}
        />
        <InboxPagination path={path} filters={filters} page={result.page} pageCount={result.pageCount} />
      </div>
    </>
  );
}
