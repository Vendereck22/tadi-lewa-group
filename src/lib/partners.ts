import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type Partner = {
  id: string;
  name: string;
  website: string | null;
  logo: string;
  /** Version pour le mode sombre ; null : le même logo dans les deux modes */
  logoDark: string | null;
  /** Dimensions du fichier, pour garder les proportions */
  width: number;
  height: number;
  /** Logo réduit à un symbole : le nom est écrit à côté, dans cette couleur */
  nameColor: string | null;
};

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const PARTNERS_TAG = "partners";

const ONE_HOUR = 60 * 60;

export const partnerOrder = [{ order: "asc" }, { createdAt: "asc" }] satisfies Prisma.PartnerOrderByWithRelationInput[];

/** Partenaires visibles, dans l'ordre choisi dans l'admin */
export const getPartners = unstable_cache(
  async (): Promise<Partner[]> => {
    const rows = await prisma.partner.findMany({
      where: { published: true },
      orderBy: partnerOrder,
      include: { logo: true, logoDark: { select: { src: true } } },
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      website: row.website,
      logo: row.logo.src,
      logoDark: row.logoDark?.src ?? null,
      width: row.logo.width ?? 480,
      height: row.logo.height ?? 240,
      nameColor: row.nameColor,
    }));
  },
  ["partners"],
  { tags: [PARTNERS_TAG], revalidate: ONE_HOUR },
);
