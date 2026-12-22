// Configuration de Prisma 7 : l'adresse de la base est ici (plus dans schema.prisma).
// Prisma 7 ne lit pas .env tout seul : dotenv le charge.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // Lancé seulement par « npx prisma db seed » (plus automatique en v7)
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Les commandes Prisma (migrations) passent par la connexion directe de Neon (sans « -pooler »).
    // `?? ""` : « prisma generate » fonctionne même sans adresse configurée.
    url: process.env.DIRECT_URL ?? "",
  },
});
