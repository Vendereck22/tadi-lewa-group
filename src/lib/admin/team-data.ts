import "server-only";
import { randomUUID } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { findMediaId } from "@/lib/admin/media-data";
import type { MoveDirection } from "@/lib/admin/ordering";
import { moveRow } from "@/lib/admin/ordering-data";
import type { AdminMember, MemberFormValues } from "@/lib/admin/team";
import { prisma } from "@/lib/db";
import { teamOrder } from "@/lib/team";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

const withPhoto = { photo: { select: { src: true } } } satisfies Prisma.TeamMemberInclude;

function toAdminMember(row: Prisma.TeamMemberGetPayload<{ include: typeof withPhoto }>): AdminMember {
  return {
    id: row.id,
    name: row.name,
    roleFr: row.roleFr,
    roleEn: row.roleEn,
    bioFr: row.bioFr,
    bioEn: row.bioEn,
    pole: row.pole,
    photo: row.photo?.src ?? "",
    linkedin: row.linkedin ?? "",
    email: row.email ?? "",
    published: row.published,
    isFounder: row.isFounder,
    messageFr: row.messageFr ?? "",
    messageEn: row.messageEn ?? "",
  };
}

export async function getAdminTeam() {
  const rows = await prisma.teamMember.findMany({ orderBy: teamOrder, include: withPhoto });
  return rows.map(toAdminMember);
}

export async function getAdminMember(id: string) {
  const row = await prisma.teamMember.findUnique({ where: { id }, include: withPhoto });
  return row && toAdminMember(row);
}

async function toDbValues({ photo, linkedin, email, messageFr, messageEn, ...values }: MemberFormValues) {
  return {
    ...values,
    photoId: photo ? await findMediaId(photo) : null,
    linkedin: linkedin || null,
    email: email || null,
    messageFr: messageFr || null,
    messageEn: messageEn || null,
  };
}

/** Un seul fondateur : le dernier choisi remplace le précédent. */
async function keepOneFounder(tx: Prisma.TransactionClient, id: string, isFounder: boolean) {
  if (!isFounder) return;
  await tx.teamMember.updateMany({ where: { isFounder: true, id: { not: id } }, data: { isFounder: false } });
}

export async function createMember(values: MemberFormValues) {
  const data = await toDbValues(values);
  await prisma.$transaction(async (tx) => {
    const last = await tx.teamMember.aggregate({ _max: { order: true } });
    const order = (last._max.order ?? -1) + 1;
    const { id } = await tx.teamMember.create({ data: { ...data, key: randomUUID(), order } });
    await keepOneFounder(tx, id, data.isFounder);
  });
  return true;
}

export async function updateMember(id: string, values: MemberFormValues) {
  const data = await toDbValues(values);
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.teamMember.updateMany({ where: { id }, data });
    if (count > 0) await keepOneFounder(tx, id, data.isFounder);
    return count > 0;
  });
}

export async function updateMemberVisibility(id: string, published: boolean) {
  return (await prisma.teamMember.updateMany({ where: { id }, data: { published } })).count > 0;
}

export async function reorderMember(id: string, direction: MoveDirection) {
  const rows = await prisma.teamMember.findMany({ orderBy: teamOrder, select: { id: true } });
  return moveRow("team", rows, id, direction);
}

export async function removeMember(id: string) {
  return (await prisma.teamMember.deleteMany({ where: { id } })).count > 0;
}
