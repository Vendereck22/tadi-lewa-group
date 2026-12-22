import type { Metadata } from "next";
import { GalleryPhotoForm } from "@/components/admin/galleries/gallery-photo-form";
import { saveGalleryPhoto } from "@/lib/actions/admin-galleries";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { requireAdmin } from "@/lib/admin/auth";
import { readGallery } from "@/lib/admin/galleries";
import { getPhotoOptions } from "@/lib/admin/media-data";

export const metadata: Metadata = { title: "Nouvelle photo" };

export default async function NewGalleryPhotoPage({ searchParams }: PageProps<"/admin/galeries/nouveau">) {
  await requireAdmin();
  const gallery = readGallery((await searchParams).galerie);
  return (
    <GalleryPhotoForm
      key={gallery}
      gallery={gallery}
      photos={await getPhotoOptions()}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={saveGalleryPhoto}
    />
  );
}
