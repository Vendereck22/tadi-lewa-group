import "server-only";
import { getTranslations } from "next-intl/server";
import type { AppointmentStatus, InboxStatus } from "@/generated/prisma/enums";
import { tableStatuses } from "@/lib/admin/fairs";
import type { InboxFilters, InboxItem, InboxPage } from "@/lib/admin/inbox";
import { MAX_RECIPIENTS } from "@/lib/admin/newsletter";
import { prisma } from "@/lib/db";
import type { ExhibitorValues } from "@/lib/admin/registrations";
import type { ContactProfile } from "@/lib/schemas/contact";

// Données personnelles des visiteurs : les pages et les actions qui utilisent ces fonctions
// appellent requireAdmin() avant.

export const PAGE_SIZE = 20;

export const receivedFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Kinshasa",
});
// Jour sans heure, enregistré à minuit UTC
const dayFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" });

export const languageName = (locale: string) => (locale === "en" ? "Anglais" : "Français");

/** Page demandée, ramenée à la dernière page existante */
export function paginate(total: number, requested: number) {
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requested, pageCount);
  return { total, page, pageCount, skip: (page - 1) * PAGE_SIZE };
}

const containing = (query: string) => ({ contains: query, mode: "insensitive" as const });

function textSearch(query: string) {
  if (!query) return {};
  const contains = containing(query);
  return { OR: [{ name: contains }, { email: contains }, { phone: contains }, { message: contains }] };
}

function registrationSearch(query: string) {
  const { OR = [] } = textSearch(query);
  return query ? { OR: [...OR, { company: containing(query) }] } : {};
}

export async function getMessages(filters: InboxFilters<InboxStatus>): Promise<InboxPage<InboxItem, InboxStatus>> {
  const where = { status: filters.status, ...textSearch(filters.query) };
  const [t, total, groups] = await Promise.all([
    getTranslations({ locale: "fr", namespace: "form" }),
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.groupBy({ by: ["status"], _count: true }),
  ]);
  const { skip, ...pagination } = paginate(total, filters.page);
  const rows = await prisma.contactMessage.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip,
    take: PAGE_SIZE,
  });

  return {
    ...pagination,
    counts: Object.fromEntries(groups.map((group) => [group.status, group._count])),
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      subject: t(`subjects.${row.subject}`),
      message: row.message,
      status: row.status,
      receivedAt: receivedFormat.format(row.createdAt),
      details: [{ label: "Langue du visiteur", value: languageName(row.locale) }],
    })),
  };
}

// « Autre » recueille aussi les valeurs inconnues (voir toContactProfile)
const inSection = (profile: ContactProfile) => ({
  profile: profile === "autre" ? { notIn: ["exposant", "partenaire"] } : profile,
});

const whereAppointments = (profile: ContactProfile, { status, query }: InboxFilters<AppointmentStatus>) => ({
  ...inSection(profile),
  status,
  ...registrationSearch(query),
});

/** Exposant à qui on peut envoyer un message : son inscription n'est pas annulée */
export const reachableExhibitor = { profile: "exposant", status: { not: "ANNULE" as const } };

/** Exposants à cocher de la liste filtrée */
const whereSelectable = (filters: InboxFilters<AppointmentStatus>) => ({
  AND: [whereAppointments("exposant", filters), reachableExhibitor],
});

export const countSelectableExhibitors = (filters: InboxFilters<AppointmentStatus>) =>
  prisma.appointment.count({ where: whereSelectable(filters) });

/** Toutes pages confondues */
export async function getSelectableExhibitorIds(filters: InboxFilters<AppointmentStatus>) {
  const rows = await prisma.appointment.findMany({
    where: whereSelectable(filters),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: MAX_RECIPIENTS,
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

/** Inscriptions d'une rubrique du formulaire de contact */
export async function getAppointments(
  profile: ContactProfile,
  filters: InboxFilters<AppointmentStatus>,
): Promise<InboxPage<InboxItem, AppointmentStatus>> {
  const where = whereAppointments(profile, filters);
  const [t, total, groups] = await Promise.all([
    getTranslations({ locale: "fr", namespace: "form" }),
    prisma.appointment.count({ where }),
    prisma.appointment.groupBy({ by: ["status"], where: inSection(profile), _count: true }),
  ]);
  const { skip, ...pagination } = paginate(total, filters.page);
  const rows = await prisma.appointment.findMany({
    where,
    include: { tables: { select: { number: true, fair: { select: { name: true } } }, orderBy: { fair: { startsOn: "desc" } } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip,
    take: PAGE_SIZE,
  });

  return {
    ...pagination,
    counts: Object.fromEntries(groups.map((group) => [group.status, group._count])),
    items: rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      subject: t(`subjects.${row.subject}`),
      message: row.message,
      status: row.status,
      receivedAt: receivedFormat.format(row.createdAt),
      // Dans « Autre », seulement pour une personne venue d'une autre rubrique
      company: profile === "autre" ? (row.company ?? undefined) : row.company,
      exhibitor:
        profile === "exposant"
          ? { tables: row.tables.map(({ number, fair }) => ({ number, fair: fair.name })) }
          : undefined,
      details: [
        // Demandée dans « Autre » seulement
        ...(profile === "autre" || row.preferredDate
          ? [{ label: "Date souhaitée", value: row.preferredDate ? dayFormat.format(row.preferredDate) : "Non précisée" }]
          : []),
        { label: "Langue du visiteur", value: languageName(row.locale) },
      ],
    })),
  };
}

// Modifications : renvoient false si la ligne n'existe plus (supprimée entre-temps).

export async function updateMessageStatus(id: string, status: InboxStatus) {
  return (await prisma.contactMessage.updateMany({ where: { id }, data: { status } })).count > 0;
}

export async function removeMessage(id: string) {
  return (await prisma.contactMessage.deleteMany({ where: { id } })).count > 0;
}

/** Un exposant qui n'est plus confirmé rend ses tables */
export async function updateAppointmentStatus(id: string, status: AppointmentStatus) {
  const update = prisma.appointment.updateMany({ where: { id }, data: { status } });
  if (tableStatuses.includes(status)) return (await update).count > 0;
  const [updated] = await prisma.$transaction([update, prisma.fairTable.deleteMany({ where: { appointmentId: id } })]);
  return updated.count > 0;
}

/** Range une inscription dans une autre rubrique ; hors des exposants, elle n'a plus de table */
export async function moveAppointment(id: string, profile: ContactProfile) {
  const update = prisma.appointment.updateMany({ where: { id }, data: { profile } });
  if (profile === "exposant") return (await update).count > 0;
  const [updated] = await prisma.$transaction([update, prisma.fairTable.deleteMany({ where: { appointmentId: id } })]);
  return updated.count > 0;
}

export async function updateExhibitor(id: string, { name, company, email, phone }: ExhibitorValues) {
  const data = { name, email, company: company || null, phone: phone || null };
  const [, updated] = await prisma.$transaction([
    // Nouvelle adresse : elle n'a pas encore reçu la confirmation
    prisma.fairTable.updateMany({
      where: { appointment: { id, profile: "exposant", email: { not: email } } },
      data: { badgeSentAt: null, badgeNumber: null },
    }),
    prisma.appointment.updateMany({ where: { id, profile: "exposant" }, data }),
  ]);
  return updated.count > 0;
}

export async function removeAppointment(id: string) {
  return (await prisma.appointment.deleteMany({ where: { id } })).count > 0;
}
