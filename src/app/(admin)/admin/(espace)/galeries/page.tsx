import { ImageIcon, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { FilterTabs } from "@/components/admin/filter-tabs";
import { GalleryList } from "@/components/admin/galleries/gallery-list";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { deleteGalleryPhoto, moveGalleryPhoto, setGalleryPhotoVisibility } from "@/lib/actions/admin-galleries";
import { requireAdmin } from "@/lib/admin/auth";
import { galleries, galleryHref, galleryNames, readGallery } from "@/lib/admin/galleries";
import { getAdminGallery, getGalleryCounts } from "@/lib/admin/galleries-data";
import { getAdminNavItem } from "@/lib/admin/navigation";

const item = getAdminNavItem("/admin/galeries");

export const metadata: Metadata = { title: item.label };

export default async function AdminGalleriesPage({ searchParams }: PageProps<"/admin/galeries">) {
  await requireAdmin();
  const gallery = readGallery((await searchParams).galerie);
  const [photos, counts] = await Promise.all([getAdminGallery(gallery), getGalleryCounts()]);

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          <Button asChild>
            <Link href={galleryHref(gallery, "/nouveau")}>
              <Plus /> Ajouter une photo
            </Link>
          </Button>
        }
      />
      <div className="mt-8 flex flex-col gap-5">
        <FilterTabs
          label="Choisir une galerie"
          tabs={galleryNames.map((name) => ({
            href: galleryHref(name),
            label: galleries[name].label,
            count: counts[name],
            active: name === gallery,
          }))}
        />
        <p className="text-sm text-muted-foreground">{galleries[gallery].place}</p>
        {photos.length === 0 ? (
          <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ImageIcon />
              </EmptyMedia>
              <EmptyTitle>Aucune photo</EmptyTitle>
              <EmptyDescription>Cette galerie est masquée sur le site tant qu&apos;elle est vide.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <GalleryList
            items={photos}
            onVisibilityChange={setGalleryPhotoVisibility}
            onMove={moveGalleryPhoto}
            onDelete={deleteGalleryPhoto}
          />
        )}
      </div>
    </>
  );
}
