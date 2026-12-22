import "server-only";
import { drawBadgeQr } from "@/lib/admin/badge-code";
import { readBadgeCode, type FairBadges } from "@/lib/admin/badges";
import { getTodayArrival } from "@/lib/admin/entrance-data";
import { describeFair } from "@/lib/admin/fairs-data";
import { prisma } from "@/lib/db";
import { publicSiteUrl } from "@/lib/site-url";

// Données personnelles des exposants : les pages et les actions qui utilisent ces fonctions
// appellent requireAdmin() avant, ou getBadgeAccess() pour les agents d'entrée.

const sentFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Kinshasa" });

export async function getFairBadges(fairId: string): Promise<FairBadges | null> {
  const fair = await prisma.fair.findUnique({
    where: { id: fairId },
    include: {
      tables: { include: { appointment: { select: { name: true, company: true } } }, orderBy: { number: "asc" } },
    },
  });
  if (!fair) return null;
  const { id, name, dates } = describeFair(fair);
  return {
    fair: { id, name, dates },
    badges: fair.tables.map((table) => ({
      id: table.id,
      number: table.number,
      name: table.appointment.name,
      company: table.appointment.company,
      code: table.code,
      qr: drawBadgeQr(table.code),
      sentAt: table.badgeSentAt && sentFormat.format(table.badgeSentAt),
      outdated: table.badgeSentAt !== null && table.badgeNumber !== table.number,
    })),
    opensSite: publicSiteUrl() !== null,
  };
}

/** Badge scanné ou recopié ; null si le code est inconnu ou si la table a été libérée */
export async function findBadge(text: string) {
  const code = readBadgeCode(text);
  if (!code) return null;
  const table = await prisma.fairTable.findUnique({
    where: { code },
    include: { fair: true, appointment: { select: { name: true, company: true, email: true, phone: true } } },
  });
  return (
    table && {
      code,
      number: table.number,
      fair: describeFair(table.fair),
      exhibitor: table.appointment,
      arrival: await getTodayArrival(table.id),
    }
  );
}
