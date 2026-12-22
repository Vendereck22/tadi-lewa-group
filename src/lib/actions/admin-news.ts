"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { newsFormSchema, newsStatuses, type NewsFormValues } from "@/lib/admin/news";
import { createNews, removeNews, updateNews, updateNewsFeatured, updateNewsStatus } from "@/lib/admin/news-data";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { NEWS_TAG } from "@/lib/news";

// Le site affiche la modification dès la visite suivante
function refreshNews() {
  updateTag(NEWS_TAG);
  refresh();
}

export async function saveNews(values: NewsFormValues, id?: string) {
  return id === undefined
    ? runAdminAction(z.tuple([newsFormSchema]), [values], createNews, refreshNews)
    : runAdminAction(z.tuple([idSchema, newsFormSchema]), [id, values], updateNews, refreshNews);
}

export async function setNewsStatus(id: string, status: string) {
  return runAdminAction(z.tuple([idSchema, z.enum(newsStatuses)]), [id, status], updateNewsStatus, refreshNews);
}

export async function setNewsFeatured(id: string, featured: boolean) {
  return runAdminAction(z.tuple([idSchema, z.boolean()]), [id, featured], updateNewsFeatured, refreshNews);
}

export async function deleteNews(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeNews, refreshNews);
}
