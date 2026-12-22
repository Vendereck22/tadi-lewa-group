import "server-only";
import { getTranslations } from "next-intl/server";
import type { InboxStatus } from "@/generated/prisma/enums";
import type { ActivityItem, MonthlyRequests, Notifications } from "@/lib/admin/activity";
import { registrationSections, toContactProfile } from "@/lib/admin/registrations";
import { prisma } from "@/lib/db";

// Données personnelles des visiteurs : les pages qui utilisent ces fonctions appellent requireAdmin() avant.

const HOUR = 60 * 60 * 1000;
const ACTIVITY_SIZE = 5;
const NOTIFICATIONS_SIZE = 6;
const MONTHS = 12;

/** Les 12 derniers mois (AAAA-MM) à l'heure de Kinshasa, du plus ancien au mois en cours */
function lastMonths(now: Date) {
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: "Africa/Kinshasa",
  })
    .format(now)
    .split("-")
    .map(Number);
  return Array.from({ length: MONTHS }, (_, index) =>
    new Date(Date.UTC(year, month - MONTHS + index, 1)).toISOString().slice(0, 7),
  );
}

async function getMonthlyRequests(now: Date): Promise<MonthlyRequests[]> {
  // Les dates sont enregistrées en UTC : on les convertit avant de les ranger par mois.
  const rows = await prisma.$queryRaw<{ month: string; messages: number; appointments: number }[]>`
    SELECT to_char("createdAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Kinshasa', 'YYYY-MM') AS month,
           (count(*) FILTER (WHERE kind = 'message'))::int AS messages,
           (count(*) FILTER (WHERE kind = 'inscription'))::int AS appointments
    FROM (
      SELECT "createdAt", 'message' AS kind FROM "ContactMessage"
      UNION ALL
      SELECT "createdAt", 'inscription' AS kind FROM "Appointment"
    ) AS requests
    WHERE "createdAt" > (now() AT TIME ZONE 'UTC') - interval '13 months'
    GROUP BY 1`;
  const byMonth = new Map(rows.map((row) => [row.month, row]));
  return lastMonths(now).map((month) => byMonth.get(month) ?? { month, messages: 0, appointments: 0 });
}

type RequestRow = { id: string; name: string; subject: string; createdAt: Date };

const requestSelect = { id: true, name: true, subject: true, createdAt: true } as const;
const appointmentSelect = { ...requestSelect, profile: true } as const;
const newestFirst = { createdAt: "desc" } as const;

async function requestItems(messages: RequestRow[], appointments: (RequestRow & { profile: string })[]): Promise<ActivityItem[]> {
  const t = await getTranslations({ locale: "fr", namespace: "form.subjects" });
  return [
    ...messages.map((row) => ({
      id: row.id,
      kind: "message" as const,
      title: `Message de ${row.name}`,
      text: t(row.subject),
      at: row.createdAt.toISOString(),
      href: "/admin/messages",
    })),
    ...appointments.map((row) => {
      const kind = toContactProfile(row.profile);
      const { path, activity } = registrationSections[kind];
      return {
        id: row.id,
        kind,
        title: `${activity} : ${row.name}`,
        text: t(row.subject),
        at: row.createdAt.toISOString(),
        href: path,
      };
    }),
  ];
}

const latest = (items: ActivityItem[], size: number) =>
  items.toSorted((a, b) => b.at.localeCompare(a.at)).slice(0, size);

async function getRecentActivity() {
  const take = ACTIVITY_SIZE;
  const [messages, appointments, subscribers, news] = await Promise.all([
    prisma.contactMessage.findMany({ select: requestSelect, orderBy: newestFirst, take }),
    prisma.appointment.findMany({ select: appointmentSelect, orderBy: newestFirst, take }),
    prisma.newsletterSubscriber.findMany({ where: { status: "ACTIF" }, orderBy: newestFirst, take }),
    prisma.news.findMany({
      where: { status: "PUBLIE", publishedAt: { not: null } },
      select: { id: true, titleFr: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
      take,
    }),
  ]);

  return latest(
    [
      ...(await requestItems(messages, appointments)),
      ...subscribers.map((row) => ({
        id: row.id,
        kind: "newsletter" as const,
        title: "Inscription à la newsletter",
        text: row.email,
        at: row.createdAt.toISOString(),
        href: "/admin/newsletter",
      })),
      ...news.flatMap((row) =>
        row.publishedAt
          ? {
              id: row.id,
              kind: "actualite" as const,
              title: "Actualité publiée",
              text: row.titleFr,
              at: row.publishedAt.toISOString(),
              href: `/admin/actualites/${row.id}`,
            }
          : [],
      ),
    ],
    ACTIVITY_SIZE,
  );
}

export async function getDashboard(now = new Date()) {
  const weekAgo = new Date(now.getTime() - 7 * 24 * HOUR);
  const twoDaysAgo = new Date(now.getTime() - 48 * HOUR);
  // Un message lu mais sans suite reste à traiter ; une inscription l'est tant qu'elle n'est ni confirmée ni annulée.
  const openMessage = { status: { in: ["NOUVEAU", "LU"] as InboxStatus[] } };
  const openAppointment = { status: "NOUVEAU" } as const;
  const late = { createdAt: { lt: twoDaysAgo } };

  const [months, activity, subscribers, newSubscribers, messages, appointments, lateMessages, lateAppointments] =
    await Promise.all([
      getMonthlyRequests(now),
      getRecentActivity(),
      prisma.newsletterSubscriber.count({ where: { status: "ACTIF" } }),
      prisma.newsletterSubscriber.count({ where: { status: "ACTIF", createdAt: { gte: weekAgo } } }),
      prisma.contactMessage.count({ where: openMessage }),
      prisma.appointment.count({ where: openAppointment }),
      prisma.contactMessage.count({ where: { ...openMessage, ...late } }),
      prisma.appointment.count({ where: { ...openAppointment, ...late } }),
    ]);

  return {
    months,
    activity,
    subscribers: { total: subscribers, lastWeek: newSubscribers },
    pending: { total: messages + appointments, late: lateMessages + lateAppointments },
  };
}

export type DashboardData = Awaited<ReturnType<typeof getDashboard>>;

/** Demandes au statut « Nouveau » : elles quittent la cloche dès qu'elles sont ouvertes ou traitées. */
export async function getNotifications(): Promise<Notifications> {
  const where = { status: "NOUVEAU" } as const;
  const take = NOTIFICATIONS_SIZE;
  const [messages, appointments, messageCount, appointmentCount] = await Promise.all([
    prisma.contactMessage.findMany({ where, select: requestSelect, orderBy: newestFirst, take }),
    prisma.appointment.findMany({ where, select: appointmentSelect, orderBy: newestFirst, take }),
    prisma.contactMessage.count({ where }),
    prisma.appointment.count({ where }),
  ]);
  const items = await requestItems(messages, appointments);
  return {
    total: messageCount + appointmentCount,
    items: latest(items, NOTIFICATIONS_SIZE).map((item) => ({ ...item, href: `${item.href}?statut=nouveau` })),
  };
}
