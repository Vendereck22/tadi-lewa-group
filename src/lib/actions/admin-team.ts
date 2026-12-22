"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { moveDirections, type MoveDirection } from "@/lib/admin/ordering";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { memberFormSchema, type MemberFormValues } from "@/lib/admin/team";
import {
  createMember,
  removeMember,
  reorderMember,
  updateMember,
  updateMemberVisibility,
} from "@/lib/admin/team-data";
import { TEAM_TAG } from "@/lib/team";

// Le site affiche la modification dès la visite suivante
function refreshTeam() {
  updateTag(TEAM_TAG);
  refresh();
}

export async function saveMember(values: MemberFormValues, id?: string) {
  return id === undefined
    ? runAdminAction(z.tuple([memberFormSchema]), [values], createMember, refreshTeam)
    : runAdminAction(z.tuple([idSchema, memberFormSchema]), [id, values], updateMember, refreshTeam);
}

export async function setMemberVisibility(id: string, published: boolean) {
  return runAdminAction(z.tuple([idSchema, z.boolean()]), [id, published], updateMemberVisibility, refreshTeam);
}

export async function moveTeamMember(id: string, direction: MoveDirection) {
  return runAdminAction(z.tuple([idSchema, z.enum(moveDirections)]), [id, direction], reorderMember, refreshTeam);
}

export async function deleteMember(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeMember, refreshTeam);
}
