import "server-only";
import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import type { Founder, TeamMember } from "@/lib/data/team";
import { prisma } from "@/lib/db";

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const TEAM_TAG = "team";

const ONE_HOUR = 60 * 60;

export const teamOrder = [{ order: "asc" }, { createdAt: "asc" }] satisfies Prisma.TeamMemberOrderByWithRelationInput[];

/** Membres visibles, dans l'ordre choisi dans l'admin, et mot du fondateur (null s'il est masqué ou vide). */
export const getTeam = unstable_cache(
  async (locale: string): Promise<{ members: TeamMember[]; founder: Founder | null }> => {
    const rows = await prisma.teamMember.findMany({
      where: { published: true },
      orderBy: teamOrder,
      include: { photo: { select: { src: true } } },
    });
    const english = locale === "en";
    const members = rows.map((row) => ({
      id: row.id,
      pole: row.pole,
      name: row.name,
      role: english ? row.roleEn : row.roleFr,
      bio: english ? row.bioEn : row.bioFr,
      photo: row.photo?.src ?? null,
      linkedin: row.linkedin,
      email: row.email,
    }));

    const index = rows.findIndex((row) => row.isFounder);
    const message = index < 0 ? null : english ? rows[index].messageEn : rows[index].messageFr;
    return { members, founder: message ? { ...members[index], message } : null };
  },
  ["team"],
  { tags: [TEAM_TAG], revalidate: ONE_HOUR },
);
