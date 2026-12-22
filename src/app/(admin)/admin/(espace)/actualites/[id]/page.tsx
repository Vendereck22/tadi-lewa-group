import { Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { NewsForm } from "@/components/admin/news/news-form";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { saveNews } from "@/lib/actions/admin-news";
import { requireAdmin } from "@/lib/admin/auth";
import { getPhotoOptions } from "@/lib/admin/media-data";
import { getAdminNewsItem } from "@/lib/admin/news-data";

export const metadata: Metadata = { title: "Modifier l'actualité" };

export default async function EditNewsPage({ params }: PageProps<"/admin/actualites/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [item, photos] = await Promise.all([getAdminNewsItem(id), getPhotoOptions()]);

  if (!item) {
    return (
      <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Newspaper />
          </EmptyMedia>
          <EmptyTitle>Actualité introuvable</EmptyTitle>
          <EmptyDescription>Elle a peut-être été supprimée.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button asChild variant="secondary">
            <Link href="/admin/actualites">Retour aux actualités</Link>
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <NewsForm
      key={item.id}
      item={item}
      photos={photos}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={saveNews}
    />
  );
}
