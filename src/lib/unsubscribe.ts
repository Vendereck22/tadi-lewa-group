import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/db";

const tokenSchema = z.uuid();

/** Désabonne la personne à qui ce lien a été envoyé. False si le lien n'est pas valable. */
export async function unsubscribe(token: unknown) {
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success) return false;
  const subscriber = await prisma.newsletterSubscriber.findUnique({
    where: { token: parsed.data },
    select: { id: true, status: true },
  });
  if (!subscriber) return false;
  if (subscriber.status === "ACTIF") {
    await prisma.newsletterSubscriber.update({
      where: { id: subscriber.id },
      data: { status: "DESINSCRIT", unsubscribedAt: new Date() },
    });
  }
  return true;
}
