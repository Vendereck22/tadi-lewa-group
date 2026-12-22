import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { ContactSettingsForm } from "@/components/admin/settings/contact-settings-form";
import { PagePhotoGrid } from "@/components/admin/settings/page-photo-grid";
import { SocialSettingsForm } from "@/components/admin/settings/social-settings-form";
import { saveContact, saveSocialLinks } from "@/lib/actions/admin-settings";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { readSettingsTab, settingsHref, settingsTabs } from "@/lib/admin/settings";
import { getContactForm, getPagePhotoForms, getSocialForm } from "@/lib/admin/settings-data";

const item = getAdminNavItem("/admin/parametres");

export const metadata: Metadata = { title: item.label };

export default async function AdminSettingsPage({ searchParams }: PageProps<"/admin/parametres">) {
  await requireAdmin();
  const tab = readSettingsTab((await searchParams).onglet);

  return (
    <>
      <AdminPageHeader item={item} />
      <div className="mt-8 flex flex-col gap-6">
        <FilterTabs
          label="Choisir une rubrique"
          tabs={settingsTabs.map(({ slug, label }) => ({ href: settingsHref(slug), label, active: slug === tab }))}
        />
        {tab === "coordonnees" && <ContactSettingsForm values={await getContactForm()} onSave={saveContact} />}
        {tab === "reseaux" && <SocialSettingsForm values={await getSocialForm()} onSave={saveSocialLinks} />}
        {tab === "photos" && <PagePhotoGrid photos={await getPagePhotoForms()} />}
      </div>
    </>
  );
}
