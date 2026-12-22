"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { signIn, signOut } from "@/auth";
import { safeAdminPath } from "@/lib/admin/auth";
import { loginSchema, type LoginValues } from "@/lib/schemas/admin";

export type LoginResult = { error: string };

// Même message que l'email existe ou non : on ne révèle pas quels comptes existent
const INVALID = "Email ou mot de passe incorrect.";

/** Connexion admin. En cas de succès, Next.js redirige (la fonction ne renvoie rien). */
export async function login(values: LoginValues, callbackUrl?: string): Promise<LoginResult | undefined> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return { error: INVALID };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: safeAdminPath(callbackUrl) });
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      return {
        error: error.code === "too_many_attempts" ? "Trop de tentatives. Réessayez dans 15 minutes." : INVALID,
      };
    }
    if (error instanceof AuthError) {
      return { error: "Connexion impossible pour le moment. Réessayez plus tard." };
    }
    // La redirection de Next.js passe par une exception : on la laisse remonter
    throw error;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}
