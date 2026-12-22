import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/auth";
import type { AdminRole } from "@/generated/prisma/enums";
import { prisma } from "@/lib/db";

// Vérification de la session côté serveur, à utiliser partout où l'on lit ou modifie des données admin.
// Le proxy (src/proxy.ts) ne fait qu'un contrôle rapide du cookie : seule cette vérification compte.

/**
 * Compte admin connecté, ou null. Le compte est relu en base : un compte supprimé
 * ou un rôle modifié prend effet tout de suite, sans attendre la fin de la session.
 */
export const getAdminUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;

  return prisma.adminUser.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, name: true, role: true },
  });
});

/**
 * Pages et actions serveur de l'admin : renvoie le compte connecté,
 * ou redirige vers la connexion. Avec `role: "ADMIN"`, les éditeurs sont renvoyés au tableau de bord.
 *
 * À appeler au début de CHAQUE action serveur admin : une action peut être appelée
 * directement, sans passer par la page qui l'affiche.
 */
export async function requireAdmin(options?: { role?: AdminRole }) {
  const user = await getAdminUser();
  if (!user) redirect("/admin/login");
  if (options?.role === "ADMIN" && user.role !== "ADMIN") redirect("/admin");
  return user;
}

/** Après connexion, on ne renvoie que vers une page de l'admin (jamais vers un autre site) */
export function safeAdminPath(path: string | undefined) {
  return path && /^\/admin(?:[/?#]|$)/.test(path) ? path : "/admin";
}
