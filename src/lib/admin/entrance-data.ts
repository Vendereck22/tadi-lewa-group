import "server-only";
import { z } from "zod";
import type { FairArrival } from "@/generated/prisma/client";
import { readScannedCode, type Arrival, type CheckInResult, type Entrance } from "@/lib/admin/entrance";
import { describeFair, toDbDay, today, toIsoDay } from "@/lib/admin/fairs-data";
import { idSchema } from "@/lib/admin/run-action";
import { describeDbError, prisma } from "@/lib/db";

// Données personnelles des exposants : les pages et les actions qui utilisent ces fonctions
// appellent requireAdmin() avant, ou getBadgeAccess() pour les agents d'entrée.

const timeFormat = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kinshasa" });
const dayLabel = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const DAY = 24 * 60 * 60 * 1000;

const describeArrival = ({ id, arrivedAt, notedBy }: FairArrival): Arrival => ({
  id,
  time: timeFormat.format(arrivedAt),
  notedBy,
});

/** Liste d'entrée d'une foire ; `asked` est un jour passé à revoir, sinon le dernier jour commencé. */
export async function getEntrance(fairId: string, asked?: string): Promise<Entrance | null> {
  const fair = await prisma.fair.findUnique({ where: { id: fairId } });
  if (!fair) return null;

  const now = today();
  const days: Entrance["days"] = [];
  const last = Math.min(fair.endsOn.getTime(), toDbDay(now).getTime());
  for (let time = last; time >= fair.startsOn.getTime(); time -= DAY) {
    const day = toIsoDay(new Date(time));
    days.push({ day, label: day === now ? "Aujourd'hui" : dayLabel.format(time) });
  }
  const day = days.find((item) => item.day === asked)?.day ?? days[0]?.day ?? toIsoDay(fair.startsOn);

  const tables = await prisma.fairTable.findMany({
    where: { fairId },
    include: {
      appointment: { select: { name: true, company: true, email: true, phone: true } },
      arrivals: { where: { day: toDbDay(day) } },
    },
    orderBy: { number: "asc" },
  });
  const { id, name, dates, state } = describeFair(fair);
  return {
    fair: { id, name, dates, state },
    days,
    day,
    isToday: day === now && days.length > 0,
    rows: tables.map(({ appointment, arrivals: [arrival], ...table }) => ({
      ...appointment,
      id: table.id,
      number: table.number,
      code: table.code,
      arrival: arrival ? describeArrival(arrival) : null,
    })),
  };
}

/** Arrivée du jour d'un badge, null si elle n'est pas notée */
export async function getTodayArrival(tableId: string) {
  const row = await prisma.fairArrival.findUnique({ where: { tableId_day: { tableId, day: toDbDay(today()) } } });
  return row && describeArrival(row);
}

/** Note l'arrivée du jour. Deux lectures au même instant : une seule est comptée, l'autre est « déjà notée ». */
async function checkIn(fairId: string, text: string, notedBy: string): Promise<CheckInResult> {
  const code = readScannedCode(text);
  const table =
    code &&
    (await prisma.fairTable.findUnique({
      where: { code },
      include: { fair: true, appointment: { select: { name: true, company: true } } },
    }));
  if (!table) return { ok: false, error: "Badge non reconnu." };
  if (table.fairId !== fairId) return { ok: false, error: `Ce badge est pour une autre foire : ${table.fair.name}.` };

  const { state, dates } = describeFair(table.fair);
  if (state !== "En cours") {
    return { ok: false, error: state === "Terminée" ? "Cette foire est terminée." : `La foire n'a pas commencé (${dates}).` };
  }

  const key = { tableId: table.id, day: toDbDay(today()) };
  const { count } = await prisma.fairArrival.createMany({ data: { ...key, notedBy }, skipDuplicates: true });
  const arrival = await prisma.fairArrival.findUnique({ where: { tableId_day: key } });
  // Table libérée ou arrivée annulée ailleurs au même moment
  if (!arrival) return { ok: false, error: "Ce badge vient d'être modifié. Scannez-le à nouveau." };
  return {
    ok: true,
    already: count === 0,
    arrival: describeArrival(arrival),
    number: table.number,
    ...table.appointment,
  };
}

// Un code QR quelconque peut contenir un long texte
const scanSchema = z.tuple([idSchema, z.string().max(4000)]);

/** Badge lu à l'entrée ou choisi dans la liste : note l'arrivée du jour. */
export async function recordArrival(fairId: string, text: string, notedBy: string): Promise<CheckInResult> {
  const parsed = scanSchema.safeParse([fairId, text]);
  if (!parsed.success) return { ok: false, error: "Badge non reconnu." };
  try {
    return await checkIn(...parsed.data, notedBy);
  } catch (error) {
    console.error("[entrée] arrivée non notée :", describeDbError(error));
    return { ok: false, error: "Enregistrement impossible pour le moment. Scannez à nouveau." };
  }
}

/** Annule une arrivée notée par erreur, le jour même seulement */
export async function removeArrival(id: string) {
  const { count } = await prisma.fairArrival.deleteMany({ where: { id, day: toDbDay(today()) } });
  return count > 0;
}
