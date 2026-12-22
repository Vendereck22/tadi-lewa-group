"use server";

import { getLocale } from "next-intl/server";
import { notifyContactRequest } from "@/lib/contact-notifications";
import { describeDbError, prisma } from "@/lib/db";
import {
  appointmentSchema,
  quickContactSchema,
  type AppointmentValues,
  type QuickContactValues,
} from "@/lib/schemas/contact";
import { spamCheck } from "@/lib/spam";

// error : clé de traduction (« form.errors.<clé> »)
export type ActionResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "emailInvalid" | "tooMany" | "unavailable" };

export async function sendQuickContact(values: QuickContactValues): Promise<ActionResult> {
  const blocked = await spamCheck("contact", values);
  if (blocked) return blocked;

  const parsed = quickContactSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "invalid" };
  }

  const { nom, telephone, email, objet, message } = parsed.data;
  const request = { name: nom, phone: telephone, email, subject: objet, message, locale: await getLocale() };
  try {
    await prisma.contactMessage.create({ data: { source: "ACCUEIL", ...request } });
  } catch (error) {
    console.error("[contact] message non enregistré :", describeDbError(error));
    return { ok: false, error: "unavailable" };
  }
  notifyContactRequest({ kind: "message", ...request });
  return { ok: true };
}

export async function sendAppointment(values: AppointmentValues): Promise<ActionResult> {
  const blocked = await spamCheck("contact", values);
  if (blocked) return blocked;

  const parsed = appointmentSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "invalid" };
  }

  const { data } = parsed;
  const request = {
    name: data.profil === "exposant" ? [data.nom, data.postnom, data.prenom].filter(Boolean).join(" ") : data.nom,
    company: data.profil === "autre" ? null : data.entreprise,
    phone: data.telephone,
    email: data.email,
    preferredDate: data.profil === "autre" && data.date ? new Date(`${data.date}T00:00:00Z`) : null,
    subject: data.profil === "partenaire" ? data.partenariat : data.objet,
    message: data.message,
    locale: await getLocale(),
  };
  try {
    await prisma.appointment.create({ data: { profile: data.profil, ...request } });
  } catch (error) {
    console.error("[contact] inscription non enregistrée :", describeDbError(error));
    return { ok: false, error: "unavailable" };
  }
  notifyContactRequest({ kind: data.profil, ...request });
  return { ok: true };
}
