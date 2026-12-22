import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-page";
import { NewsList } from "@/components/admin/news/news-list";
import { Button } from "@/components/ui/button";
import { deleteNews, setNewsFeatured, setNewsStatus } from "@/lib/actions/admin-news";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminNavItem } from "@/lib/admin/navigation";
import { getAdminNews } from "@/lib/admin/news-data";

const item = getAdminNavItem("/admin/actualites");

export const metadata: Metadata = { title: item.label };

export default async function AdminNewsPage() {
  await requireAdmin();
  const news = await getAdminNews();

  return (
    <>
      <AdminPageHeader
        item={item}
        actions={
          <Button asChild>
            <Link href="/admin/actualites/nouveau">
              <Plus /> Nouvelle actualité
            </Link>
          </Button>
        }
      />
      <NewsList items={news} onStatusChange={setNewsStatus} onFeaturedChange={setNewsFeatured} onDelete={deleteNews} />
    </>
  );
}
