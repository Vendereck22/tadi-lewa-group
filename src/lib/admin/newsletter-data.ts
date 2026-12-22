import "server-only";
import type { CampaignAudience, SubscriberStatus } from "@/generated/prisma/enums";
import type { NewsletterDeliveryWhereInput, NewsletterSubscriberWhereInput } from "@/generated/prisma/models";
import type { InboxPage } from "@/lib/admin/inbox";
import { languageName, PAGE_SIZE, paginate, reachableExhibitor, receivedFormat } from "@/lib/admin/inbox-data";
import {
  languageFilter,
  MAX_RECIPIENTS,
  periodFilter,
  type CampaignDetails,
  type CampaignItem,
  type CampaignProgress,
  type NewsletterMessageValues,
  type SubscriberFilters,
  type SubscriberItem,
} from "@/lib/admin/newsletter";
import { prisma } from "@/lib/db";

// Données personnelles : les pages et les actions qui utilisent ces fonctions appellent requireAdmin() avant.

const ONE_DAY = 24 * 60 * 60 * 1000;
/** Lignes écrites ou lues à la fois dans la base */
const CHUNK = 1000;

function whereSubscribers({ status, query, extra = {} }: SubscriberFilters): NewsletterSubscriberWhereInput {
  const days = Number(extra[periodFilter.name]);
  return {
    status,
    locale: extra[languageFilter.name],
    ...(query && { email: { contains: query, mode: "insensitive" } }),
    ...(days > 0 && { createdAt: { gte: new Date(Date.now() - days * ONE_DAY) } }),
  };
}

const newestFirst = [{ createdAt: "desc" as const }, { id: "desc" as const }];

export async function getSubscribers(
  filters: SubscriberFilters,
): Promise<InboxPage<SubscriberItem, SubscriberStatus> & { selectable: number }> {
  const where = whereSubscribers(filters);
  const [total, selectable, groups] = await Promise.all([
    prisma.newsletterSubscriber.count({ where }),
    prisma.newsletterSubscriber.count({ where: { AND: [where, { status: "ACTIF" }] } }),
    prisma.newsletterSubscriber.groupBy({ by: ["status"], _count: true }),
  ]);
  const { skip, ...pagination } = paginate(total, filters.page);
  const rows = await prisma.newsletterSubscriber.findMany({ where, orderBy: newestFirst, skip, take: PAGE_SIZE });

  return {
    ...pagination,
    selectable,
    counts: Object.fromEntries(groups.map((group) => [group.status, group._count])),
    items: rows.map((row) => ({
      id: row.id,
      email: row.email,
      status: row.status,
      language: languageName(row.locale),
      subscribedAt: receivedFormat.format(row.createdAt),
    })),
  };
}

/** Abonnés inscrits correspondant aux filtres, toutes pages confondues */
export async function getSelectableIds(filters: SubscriberFilters) {
  const rows = await prisma.newsletterSubscriber.findMany({
    where: { AND: [whereSubscribers(filters), { status: "ACTIF" }] },
    orderBy: newestFirst,
    take: MAX_RECIPIENTS,
    select: { id: true },
  });
  return rows.map((row) => row.id);
}

export async function updateSubscriberStatus(id: string, status: SubscriberStatus) {
  const unsubscribedAt = status === "DESINSCRIT" ? new Date() : null;
  return (await prisma.newsletterSubscriber.updateMany({ where: { id }, data: { status, unsubscribedAt } })).count > 0;
}

export async function removeSubscriber(id: string) {
  return (await prisma.newsletterSubscriber.deleteMany({ where: { id } })).count > 0;
}

// Messages envoyés

function toProgress(groups: { status: string; _count: number }[]): CampaignProgress {
  const count = (status: string) => groups.find((group) => group.status === status)?._count ?? 0;
  return { sent: count("ENVOYE"), failed: count("ECHEC"), pending: count("EN_ATTENTE") + count("EN_COURS") };
}

export async function getProgress(campaignId: string) {
  const groups = await prisma.newsletterDelivery.groupBy({ by: ["status"], where: { campaignId }, _count: true });
  return toProgress(groups);
}

export async function getCampaigns(audience: CampaignAudience, requestedPage: number) {
  const where = { audience };
  const { skip, ...pagination } = paginate(await prisma.newsletterCampaign.count({ where }), requestedPage);
  const rows = await prisma.newsletterCampaign.findMany({
    where,
    orderBy: newestFirst,
    skip,
    take: PAGE_SIZE,
    omit: { body: true },
  });
  const groups = await prisma.newsletterDelivery.groupBy({
    by: ["campaignId", "status"],
    where: { campaignId: { in: rows.map((row) => row.id) } },
    _count: true,
  });
  const items = rows.map(
    ({ id, subject, sentBy, createdAt }): CampaignItem => ({
      id,
      audience,
      subject,
      sentBy,
      sentAt: receivedFormat.format(createdAt),
      ...toProgress(groups.filter((group) => group.campaignId === id)),
    }),
  );
  return { ...pagination, items };
}

const failed = { status: "ECHEC" as const };
/** La personne peut encore recevoir des messages */
const stillReachable: NewsletterDeliveryWhereInput = {
  OR: [{ subscriber: { is: { status: "ACTIF" } } }, { appointment: { is: reachableExhibitor } }],
};

export async function getCampaign(audience: CampaignAudience, id: string): Promise<CampaignDetails | null> {
  const [campaign, progress, retryable, failures] = await Promise.all([
    prisma.newsletterCampaign.findUnique({ where: { id, audience } }),
    getProgress(id),
    prisma.newsletterDelivery.count({ where: { campaignId: id, ...failed, ...stillReachable } }),
    prisma.newsletterDelivery.findMany({
      where: { campaignId: id, ...failed },
      orderBy: { id: "asc" },
      take: 100,
      select: {
        id: true,
        error: true,
        subscriber: { select: { email: true } },
        appointment: { select: { email: true } },
      },
    }),
  ]);
  if (!campaign) return null;
  return {
    id,
    audience,
    subject: campaign.subject,
    body: campaign.body,
    sentBy: campaign.sentBy,
    sentAt: receivedFormat.format(campaign.createdAt),
    ...progress,
    retryable,
    failures: failures.map((failure) => ({
      id: failure.id,
      email: (failure.subscriber ?? failure.appointment)?.email ?? "Adresse supprimée",
      reason: failure.error ?? "Raison inconnue",
    })),
  };
}

/**
 * Enregistre le message et ses destinataires. Rien n'est encore envoyé. Null si plus personne n'est inscrit.
 * Un exposant inscrit plusieurs fois avec la même adresse ne reçoit le message qu'une fois.
 */
export async function createCampaign(
  audience: CampaignAudience,
  values: NewsletterMessageValues,
  recipientIds: string[],
  sentBy: string,
) {
  const ids = [...new Set(recipientIds)];
  const chunks = Array.from({ length: Math.ceil(ids.length / CHUNK) }, (_, i) => ids.slice(i * CHUNK, (i + 1) * CHUNK));

  return prisma.$transaction(
    async (tx) => {
      const campaign = await tx.newsletterCampaign.create({ data: { ...values, audience, sentBy }, select: { id: true } });
      const addresses = new Set<string>();
      let total = 0;
      for (const chunk of chunks) {
        const inChunk = { id: { in: chunk } };
        const select = { id: true, email: true };
        const people =
          audience === "EXPOSANTS"
            ? await tx.appointment.findMany({ where: { ...inChunk, ...reachableExhibitor }, orderBy: newestFirst, select })
            : await tx.newsletterSubscriber.findMany({ where: { ...inChunk, status: "ACTIF" }, select });
        const recipients = people.filter(({ email }) => {
          const address = email.toLowerCase();
          return !addresses.has(address) && addresses.add(address);
        });
        const { count } = await tx.newsletterDelivery.createMany({
          data: recipients.map(({ id }) => ({
            campaignId: campaign.id,
            ...(audience === "EXPOSANTS" ? { appointmentId: id } : { subscriberId: id }),
          })),
        });
        total += count;
      }
      if (total === 0) {
        await tx.newsletterCampaign.delete({ where: { id: campaign.id } });
        return null;
      }
      return { id: campaign.id, total };
    },
    { timeout: 30_000 },
  );
}

/** Remet en attente les échecs des personnes toujours inscrites */
export async function requeueFailures(campaignId: string) {
  const { count } = await prisma.newsletterDelivery.updateMany({
    where: { campaignId, ...failed, ...stillReachable },
    data: { status: "EN_ATTENTE", error: null },
  });
  return count > 0;
}
