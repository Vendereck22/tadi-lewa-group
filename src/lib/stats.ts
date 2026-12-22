import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

export type Stat = {
  id: string;
  value: number;
  /** Affiché après le nombre, en plus petit (« + », « % »…) */
  suffix: string | null;
  label: string;
};

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const STATS_TAG = "stats";

const ONE_HOUR = 60 * 60;

export const statOrder = [{ order: "asc" }, { id: "asc" }] satisfies Prisma.StatOrderByWithRelationInput[];

/** Chiffres visibles, dans l'ordre choisi dans l'admin */
export const getStats = unstable_cache(
  async (locale: string): Promise<Stat[]> => {
    const rows = await prisma.stat.findMany({ where: { published: true }, orderBy: statOrder });
    return rows.map(({ id, value, suffix, labelFr, labelEn }) => ({
      id,
      value,
      suffix,
      label: locale === "en" ? labelEn : labelFr,
    }));
  },
  ["stats"],
  { tags: [STATS_TAG], revalidate: ONE_HOUR },
);
