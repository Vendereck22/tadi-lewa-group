import { FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { InboxEmpty, InboxPagination } from "@/components/admin/inbox/inbox-footer";
import { InboxToolbar } from "@/components/admin/inbox/inbox-toolbar";
import { MediaLibrary } from "@/components/admin/media/media-library";
import { PhotoUploadButton } from "@/components/admin/media/photo-upload-button";
import { deletePhoto, prepareUpload, registerPhoto, savePhotoTexts } from "@/lib/actions/admin-media";
import { requireAdmin } from "@/lib/admin/auth";
import { readInboxFilters } from "@/lib/admin/inbox";
import { mediaKindLabels } from "@/lib/admin/media";
import { getMediaPage } from "@/lib/admin/media-data";
import { getAdminNavItem } from "@/lib/admin/navigation";

const path = "/admin/medias";
const item = getAdminNavItem(path);

export const metadata: Metadata = { title: item.label };

export default async function Page({ searchParams }: PageProps<"/admin/medias">) {
  await requireAdmin();
  const filters = readInboxFilters(await searchParams, mediaKindLabels);
  const result = await getMediaPage(filters);

  return (
    <>
      <AdminPageHeader item={item} actions={<PhotoUploadButton onPrepare={prepareUpload} onRegister={registerPhoto} />} />
      <div className="mt-8 flex flex-col gap-5">
        <InboxToolbar
          path={path}
          labels={mediaKindLabels}
          counts={result.counts}
          filters={filters}
          searchLabel="Rechercher une photo"
          allLabel="Toutes"
        />
        {result.items.length === 0 ? (
          <InboxEmpty
            path={path}
            filters={filters}
            icon={FolderOpen}
            title="Aucune photo"
            text="Ajoutez une première photo avec le bouton en haut de la page."
          />
        ) : (
          <MediaLibrary items={result.items} onSave={savePhotoTexts} onDelete={deletePhoto} />
        )}
        <InboxPagination path={path} filters={filters} page={result.page} pageCount={result.pageCount} />
      </div>
    </>
  );
}
