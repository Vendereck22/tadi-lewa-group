import "server-only";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

// Adaptateur Neon, sur la connexion « pooled » (DATABASE_URL).
function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL manquant : ajoutez l'adresse « pooled » de Neon dans .env, ou dans les variables de Vercel");
  }
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

// Client unique en dev : le rechargement à chaud multiplierait les connexions.
// Il est recréé après « prisma generate », sinon il ne connaîtrait pas les nouveaux champs.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const existing = globalForPrisma.prisma;

export const prisma = existing instanceof PrismaClient ? existing : createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/** Nom et code de l'erreur, pour les journaux. Le message complet peut contenir les données envoyées. */
export function describeDbError(error: unknown) {
  if (!(error instanceof Error)) return "erreur inconnue";
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? `${error.name} ${code}` : error.name;
}
