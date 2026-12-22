import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PagePhotoForm } from "@/components/admin/settings/page-photo-form";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { savePagePhoto } from "@/lib/actions/admin-settings";
import { requireAdmin } from "@/lib/admin/auth";
import { getPhotoOptions } from "@/lib/admin/media-data";
import { readPagePhotoKey } from "@/lib/admin/page-photos";
import { settingsHref } from "@/lib/admin/settings";
import { getPagePhotoForms } from "@/lib/admin/settings-data";

export const metadata: Metadata = { title: "Modifier la photo" };

export default async function EditPagePhotoPage({ params }: PageProps<"/admin/parametres/photos/[key]">) {
  await requireAdmin();
  const key = readPagePhotoKey((await params).key);
  if (!key) redirect(settingsHref("photos"));
  const [forms, photos] = await Promise.all([getPagePhotoForms(), getPhotoOptions()]);

  return (
    <PagePhotoForm
      key={key}
      photoKey={key}
      values={forms[key]}
      photos={photos}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={savePagePhoto}
    />
  );
}
