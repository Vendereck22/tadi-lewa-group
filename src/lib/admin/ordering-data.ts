import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { moveInList, type MoveDirection } from "@/lib/admin/ordering";
import { prisma } from "@/lib/db";

const tables = {
  team: Prisma.sql`"TeamMember"`,
  partners: Prisma.sql`"Partner"`,
  galleries: Prisma.sql`"GalleryItem"`,
  stats: Prisma.sql`"Stat"`,
};

/** Déplace un élément et renumérote toute la liste en une seule requête. `rows` : la liste dans son ordre actuel. */
export async function moveRow(table: keyof typeof tables, rows: { id: string }[], id: string, direction: MoveDirection) {
  const ids = moveInList(rows.map((row) => row.id), id, direction);
  if (!ids) return false;
  await prisma.$executeRaw`
    UPDATE ${tables[table]} AS item
    SET "order" = (ranked.rank - 1)::int
    FROM unnest(${ids}::text[]) WITH ORDINALITY AS ranked(id, rank)
    WHERE item.id = ranked.id`;
  return true;
}
