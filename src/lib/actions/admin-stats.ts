"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { moveDirections, type MoveDirection } from "@/lib/admin/ordering";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { statFormSchema, type StatFormValues } from "@/lib/admin/stats";
import { createStat, removeStat, reorderStat, updateStat, updateStatVisibility } from "@/lib/admin/stats-data";
import { STATS_TAG } from "@/lib/stats";

// Le site affiche la modification dès la visite suivante
function refreshStats() {
  updateTag(STATS_TAG);
  refresh();
}

export async function saveStat(values: StatFormValues, id?: string) {
  return id === undefined
    ? runAdminAction(z.tuple([statFormSchema]), [values], createStat, refreshStats)
    : runAdminAction(z.tuple([idSchema, statFormSchema]), [id, values], updateStat, refreshStats);
}

export async function setStatVisibility(id: string, published: boolean) {
  return runAdminAction(z.tuple([idSchema, z.boolean()]), [id, published], updateStatVisibility, refreshStats);
}

export async function moveStat(id: string, direction: MoveDirection) {
  return runAdminAction(z.tuple([idSchema, z.enum(moveDirections)]), [id, direction], reorderStat, refreshStats);
}

export async function deleteStat(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeStat, refreshStats);
}
