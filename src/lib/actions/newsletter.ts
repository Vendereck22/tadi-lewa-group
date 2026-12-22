"use server";

import { getLocale } from "next-intl/server";
import type { ActionResult } from "@/lib/actions/contact";
import { describeDbError, prisma } from "@/lib/db";
import { newsletterSchema, type NewsletterValues } from "@/lib/schemas/contact";
import { spamCheck } from "@/lib/spam";
import { unsubscribe } from "@/lib/unsubscribe";

export async function subscribeNewsletter(values: NewsletterValues): Promise<ActionResult> {
  const blocked = await spamCheck("newsletter", values);
  if (blocked) return blocked;

  const parsed = newsletterSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "emailInvalid" };
  }

  // Adresse déjà inscrite : même réponse, pour ne pas révéler qui est abonné.
  const email = parsed.data.email.toLowerCase();
  try {
    const locale = await getLocale();
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { status: "ACTIF", unsubscribedAt: null, locale },
      create: { email, locale },
    });
  } catch (error) {
    console.error("[newsletter] inscription non enregistrée :", describeDbError(error));
    return { ok: false, error: "unavailable" };
  }
  return { ok: true };
}

export async function unsubscribeNewsletter(token: string): Promise<"done" | "invalid" | "unavailable"> {
  try {
    return (await unsubscribe(token)) ? "done" : "invalid";
  } catch (error) {
    console.error("[newsletter] désabonnement impossible :", describeDbError(error));
    return "unavailable";
  }
}
