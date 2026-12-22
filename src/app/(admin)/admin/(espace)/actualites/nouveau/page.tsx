import type { Metadata } from "next";
import { NewsForm } from "@/components/admin/news/news-form";
import { prepareUpload, registerPhoto } from "@/lib/actions/admin-media";
import { saveNews } from "@/lib/actions/admin-news";
import { requireAdmin } from "@/lib/admin/auth";
import { getPhotoOptions } from "@/lib/admin/media-data";

export const metadata: Metadata = { title: "Nouvelle actualité" };

export default async function NewNewsPage() {
  await requireAdmin();
  return (
    <NewsForm
      photos={await getPhotoOptions()}
      uploadActions={{ onPrepare: prepareUpload, onRegister: registerPhoto }}
      onSave={saveNews}
    />
  );
}
