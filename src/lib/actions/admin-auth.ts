"use server";

import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { signIn, signOut } from "@/auth";
import { safeAdminPath } from "@/lib/admin/auth";
import { checkPassword, LoginRefused, sendPin } from "@/lib/admin/login";
import { describeDbError } from "@/lib/db";
import { loginSchema, pinLoginSchema, type LoginValues, type PinLoginValues } from "@/lib/schemas/admin";

const UNAVAILABLE = "Connexion impossible pour le moment. Réessayez plus tard.";

/** `resendIn` : secondes à attendre avant de pouvoir demander un autre code */
export type PinSent = { resendIn: number } | { error: string };

/**
 * Première étape : le mot de passe. Aucune session ne s'ouvre ; le code PIN part à l'adresse du compte.
 * Rappelée telle quelle pour demander un autre code.
 */
export async function startLogin(values: LoginValues): Promise<PinSent> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return { error: "Email ou mot de passe incorrect." };

  try {
    const user = await checkPassword(parsed.data, await headers());
    return { resendIn: await sendPin(user) };
  } catch (error) {
    if (error instanceof LoginRefused) return { error: error.reason };
    console.error("[connexion] vérification impossible :", describeDbError(error));
    return { error: UNAVAILABLE };
  }
}

/** `retry` : seul le code PIN est en cause, on peut le ressaisir ou en demander un autre */
export type LoginResult = { error: string; retry: boolean };

/** Deuxième étape : mot de passe et code PIN ensemble. En cas de succès, Next.js redirige (rien n'est renvoyé). */
export async function login(values: PinLoginValues, callbackUrl?: string): Promise<LoginResult | undefined> {
  const parsed = pinLoginSchema.safeParse(values);
  if (!parsed.success) return { error: "Le code PIN contient 6 chiffres.", retry: true };

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: safeAdminPath(callbackUrl) });
  } catch (error) {
    if (error instanceof LoginRefused) return { error: error.reason, retry: error.code === "pin_invalid" || error.code === "pin_expired" };
    if (error instanceof AuthError) return { error: UNAVAILABLE, retry: false };
    // La redirection de Next.js passe par une exception : on la laisse remonter
    throw error;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}
