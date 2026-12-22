import "server-only";
import { randomUUID } from "node:crypto";
import type { Stat } from "@/generated/prisma/client";
import type { MoveDirection } from "@/lib/admin/ordering";
import { moveRow } from "@/lib/admin/ordering-data";
import { readFigure, type AdminStat, type StatFormValues } from "@/lib/admin/stats";
import { prisma } from "@/lib/db";
import { statOrder } from "@/lib/stats";

// Les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

function toAdminStat(row: Stat): AdminStat {
  return {
    id: row.id,
    name: row.labelFr,
    value: String(row.value),
    suffix: row.suffix ?? "",
    labelFr: row.labelFr,
    labelEn: row.labelEn,
    published: row.published,
  };
}

export async function getAdminStats() {
  return (await prisma.stat.findMany({ orderBy: statOrder })).map(toAdminStat);
}

export async function getAdminStat(id: string) {
  const row = await prisma.stat.findUnique({ where: { id } });
  return row && toAdminStat(row);
}

function toDbValues({ value, suffix, ...values }: StatFormValues) {
  const figure = readFigure(value);
  if (figure === null) throw new Error("Nombre invalide");
  return { ...values, value: figure, suffix: suffix || null };
}

export async function createStat(values: StatFormValues) {
  const data = toDbValues(values);
  await prisma.$transaction(async (tx) => {
    const last = await tx.stat.aggregate({ _max: { order: true } });
    await tx.stat.create({ data: { ...data, key: randomUUID(), order: (last._max.order ?? -1) + 1 } });
  });
  return true;
}

export async function updateStat(id: string, values: StatFormValues) {
  return (await prisma.stat.updateMany({ where: { id }, data: toDbValues(values) })).count > 0;
}

export async function updateStatVisibility(id: string, published: boolean) {
  return (await prisma.stat.updateMany({ where: { id }, data: { published } })).count > 0;
}

export async function reorderStat(id: string, direction: MoveDirection) {
  const rows = await prisma.stat.findMany({ orderBy: statOrder, select: { id: true } });
  return moveRow("stats", rows, id, direction);
}

export async function removeStat(id: string) {
  return (await prisma.stat.deleteMany({ where: { id } })).count > 0;
}
