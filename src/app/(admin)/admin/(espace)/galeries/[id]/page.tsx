import { ImageIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { GalleryPhotoForm } from "@/components/admin/galleries/gallery-photo-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { saveGalleryPhoto } from "@/lib/actions/admin-galleries";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminGalleryPhoto } from "@/lib/admin/galleries-data";
import { getPhotoOptions } from "@/lib/admin/media-data";

export const metadata: Metadata = { title: "Modifier la photo" };

export default async function EditGalleryPhotoPage({ params }: PageProps<"/admin/galeries/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [item, photos] = await Promise.all([getAdminGalleryPhoto(id), getPhotoOptions()]);

  if (!item) {
    return (
      <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ImageIcon />
          </EmptyMedia>
          <EmptyTitle>Photo introuvable</EmptyTitle>
          <EmptyDescription>Elle a peut-être été retirée de la galerie.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="secondary">
            <Link href="/admin/galeries">Retour aux galeries</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <GalleryPhotoForm
      key={item.id}
      gallery={item.gallery}
      item={item}
      photos={photos}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={saveGalleryPhoto}
    />
  );
}
