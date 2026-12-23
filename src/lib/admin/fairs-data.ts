import "server-only";
import type { Fair, FairTable } from "@/generated/prisma/client";
import { createBadgeCode } from "@/lib/admin/badge-code";
import { fairLimits, readTableCount, type FairFormValues, type FairItem, type FairPlan } from "@/lib/admin/fairs";
import { prisma } from "@/lib/db";

// Données personnelles des exposants : les pages et les actions qui utilisent ces fonctions
// appellent requireAdmin() avant.

// Jours sans heure, enregistrés à minuit UTC
const dayFormats = {
  fr: new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }),
};
export const toIsoDay = (date: Date) => date.toISOString().slice(0, 10);
export const toDbDay = (day: string) => new Date(`${day}T00:00:00Z`);

/** « 12–15 mars 2027 » */
export const formatFairDates = ({ startsOn, endsOn }: Pick<Fair, "startsOn" | "endsOn">, locale: "fr" | "en" = "fr") =>
  dayFormats[locale].formatRange(startsOn, endsOn);

const sentFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Kinshasa" });

/** Dernier email envoyé avec le badge, et si la table a changé depuis */
export const describeSending = ({ number, badgeSentAt, badgeNumber }: Pick<FairTable, "number" | "badgeSentAt" | "badgeNumber">) => ({
  sentAt: badgeSentAt && sentFormat.format(badgeSentAt),
  outdated: badgeSentAt !== null && badgeNumber !== number,
});

/** Aujourd'hui à Kinshasa, AAAA-MM-JJ */
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kinshasa" }).format(new Date());

export function describeFair(fair: Fair) {
  const { id, name, startsOn, endsOn, tableCount } = fair;
  const now = today();
  const state = now < toIsoDay(startsOn) ? "À venir" : now > toIsoDay(endsOn) ? "Terminée" : "En cours";
  return { id, name, dates: formatFairDates(fair), state, tableCount };
}

export async function getFairs(): Promise<FairItem[]> {
  const rows = await prisma.fair.findMany({
    include: { _count: { select: { tables: true } } },
    orderBy: [{ startsOn: "desc" }, { id: "desc" }],
  });
  return rows.map((row) => ({ ...describeFair(row), takenCount: row._count.tables }));
}

const exhibitorSelect = { id: true, name: true, company: true, email: true, phone: true } as const;

/** Exposants confirmés qui n'ont de table dans aucune de ces foires, du premier inscrit au dernier */
export const getWaitingExhibitors = (fairIds: string[]) =>
  prisma.appointment.findMany({
    where: { profile: "exposant", status: "CONFIRME", tables: { none: { fairId: { in: fairIds } } } },
    select: exhibitorSelect,
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

export async function getFairPlan(id: string): Promise<FairPlan | null> {
  const [fair, waiting] = await Promise.all([
    prisma.fair.findUnique({
      where: { id },
      include: {
        tables: {
          select: {
            id: true,
            number: true,
            badgeSentAt: true,
            badgeNumber: true,
            appointment: { select: exhibitorSelect },
          },
          orderBy: { number: "asc" },
        },
      },
    }),
    getWaitingExhibitors([id]),
  ]);
  if (!fair) return null;
  return {
    ...describeFair(fair),
    tables: fair.tables.map((table) => ({
      id: table.id,
      number: table.number,
      exhibitor: table.appointment,
      ...describeSending(table),
    })),
    waiting,
  };
}

export async function getFairForm(id: string): Promise<(FairFormValues & { id: string }) | null> {
  const row = await prisma.fair.findUnique({ where: { id } });
  return (
    row && {
      id: row.id,
      name: row.name,
      startsOn: toIsoDay(row.startsOn),
      endsOn: toIsoDay(row.endsOn),
      tableCount: String(row.tableCount),
    }
  );
}

function toDbValues({ name, startsOn, endsOn, tableCount }: FairFormValues) {
  const count = readTableCount(tableCount);
  if (count === null) throw new Error("Nombre de tables invalide");
  return { name, startsOn: toDbDay(startsOn), endsOn: toDbDay(endsOn), tableCount: count };
}

export async function createFair(values: FairFormValues) {
  await prisma.fair.create({ data: toDbValues(values) });
  return true;
}

export async function updateFair(id: string, values: FairFormValues) {
  const data = toDbValues(values);
  return prisma.$transaction(async (tx) => {
    // Verrou : aucune table ne peut être donnée pendant qu'on change leur nombre
    await tx.$queryRaw`SELECT "id" FROM "Fair" WHERE "id" = ${id} FOR UPDATE`;
    const last = await tx.fairTable.findFirst({
      where: { fairId: id, number: { gt: data.tableCount } },
      orderBy: { number: "desc" },
      select: { number: true, appointment: { select: { name: true } } },
    });
    if (last) {
      return {
        error: `La table ${last.number} est donnée à ${last.appointment.name}. Libérez-la, ou gardez au moins ${last.number} tables.`,
      };
    }
    return (await tx.fair.updateMany({ where: { id }, data })).count > 0;
  });
}

export async function removeFair(id: string) {
  return (await prisma.fair.deleteMany({ where: { id } })).count > 0;
}

/**
 * Donne la table `number` à un exposant ; s'il en a déjà une dans cette foire, il en change.
 * `previousTableId` : sa table dans une autre foire, libérée en même temps.
 */
export async function assignTable(fairId: string, appointmentId: string, number: number, previousTableId?: string) {
  try {
    return await prisma.$transaction(async (tx) => {
      // Verrous : le nombre de tables et le statut de l'exposant ne changent pas pendant l'attribution
      const [fair] = await tx.$queryRaw<{ tableCount: number }[]>`
        SELECT "tableCount" FROM "Fair" WHERE "id" = ${fairId} FOR SHARE`;
      const [exhibitor] = await tx.$queryRaw<{ name: string; ready: boolean }[]>`
        SELECT "name", ("profile" = 'exposant' AND "status" = 'CONFIRME') AS "ready"
        FROM "Appointment" WHERE "id" = ${appointmentId} FOR SHARE`;
      if (!fair || !exhibitor) return false;
      if (number > Math.min(fair.tableCount, fairLimits.tables)) return { error: `La table ${number} n'existe pas.` };
      if (!exhibitor.ready) return { error: `${exhibitor.name} n'est pas un exposant confirmé.` };

      const taken = await tx.fairTable.findUnique({
        where: { fairId_number: { fairId, number } },
        select: { appointmentId: true, appointment: { select: { name: true } } },
      });
      if (taken && taken.appointmentId !== appointmentId) {
        return { error: `La table ${number} est déjà donnée à ${taken.appointment.name}.` };
      }
      await tx.fairTable.upsert({
        where: { fairId_appointmentId: { fairId, appointmentId } },
        create: { fairId, appointmentId, number, code: createBadgeCode() },
        // Le badge garde son code : il indique la nouvelle table quand on le scanne
        update: { number },
      });
      if (previousTableId) {
        await tx.fairTable.deleteMany({ where: { id: previousTableId, appointmentId, fairId: { not: fairId } } });
      }
      return true;
    });
  } catch (error) {
    // Deux attributions au même instant : la base n'en garde qu'une
    if ((error as { code?: unknown }).code === "P2002") {
      return { error: `La table ${number} vient d'être donnée à un autre exposant.` };
    }
    throw error;
  }
}

export async function releaseTable(id: string) {
  return (await prisma.fairTable.deleteMany({ where: { id } })).count > 0;
}
