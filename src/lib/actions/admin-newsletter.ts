"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { CampaignAudience, SubscriberStatus } from "@/generated/prisma/enums";
import { requireAdmin } from "@/lib/admin/auth";
import { appointmentStatusLabels, readInboxFilters, type SearchParams } from "@/lib/admin/inbox";
import { getSelectableExhibitorIds } from "@/lib/admin/inbox-data";
import {
  MAX_RECIPIENTS,
  newsletterMessageSchema,
  readSubscriberFilters,
  type BatchResult,
  type NewsletterMessageValues,
} from "@/lib/admin/newsletter";
import {
  createCampaign,
  getSelectableIds,
  removeSubscriber,
  requeueFailures,
  updateSubscriberStatus,
} from "@/lib/admin/newsletter-data";
import { sendNextBatch, sendTest } from "@/lib/admin/newsletter-sending";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { describeDbError } from "@/lib/db";
import { isMailConfigured } from "@/lib/mail";

type Failure = { ok: false; error: string };
const invalid: Failure = { ok: false, error: "Demande invalide." };
const notConfigured: Failure = { ok: false, error: "L'envoi d'emails n'est pas encore configuré." };

function unavailable(what: string, error: unknown): Failure {
  console.error(`[newsletter] ${what} :`, describeDbError(error));
  return { ok: false, error: "Impossible pour le moment. Réessayez." };
}

export async function setSubscriberStatus(id: string, status: string) {
  return runAdminAction(z.tuple([idSchema, z.enum(SubscriberStatus)]), [id, status], updateSubscriberStatus, refresh);
}

export async function deleteSubscriber(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeSubscriber, refresh);
}

const audienceSchema = z.enum(CampaignAudience);

/** Toutes les personnes à cocher de la liste filtrée (mêmes filtres que dans l'adresse de la page) */
export async function selectRecipients(
  audience: CampaignAudience,
  params: SearchParams,
): Promise<{ ok: true; ids: string[] } | Failure> {
  await requireAdmin();
  const parsed = z.tuple([audienceSchema, z.record(z.string().max(20), z.string().max(200))]).safeParse([audience, params]);
  if (!parsed.success) return invalid;
  const [people, filters] = parsed.data;
  try {
    const ids =
      people === "EXPOSANTS"
        ? await getSelectableExhibitorIds(readInboxFilters(filters, appointmentStatusLabels))
        : await getSelectableIds(readSubscriberFilters(filters));
    return { ok: true, ids };
  } catch (error) {
    return unavailable("sélection impossible", error);
  }
}

export async function sendTestMessage(audience: CampaignAudience, values: NewsletterMessageValues) {
  const { email } = await requireAdmin();
  return runAdminAction(
    z.tuple([audienceSchema, newsletterMessageSchema]),
    [audience, values],
    (people, message) => sendTest(people, message, email),
    () => {},
  );
}

/** Enregistre le message et ses destinataires ; l'envoi se fait ensuite avec `sendBatch`. */
export async function startCampaign(
  audience: CampaignAudience,
  values: NewsletterMessageValues,
  recipientIds: string[],
): Promise<{ ok: true; id: string; total: number } | Failure> {
  const admin = await requireAdmin();
  if (!isMailConfigured()) return notConfigured;
  const parsed = z
    .tuple([audienceSchema, newsletterMessageSchema, z.array(idSchema).min(1).max(MAX_RECIPIENTS)])
    .safeParse([audience, values, recipientIds]);
  if (!parsed.success) return invalid;
  try {
    const campaign = await createCampaign(...parsed.data, admin.name);
    return campaign ? { ok: true, ...campaign } : { ok: false, error: "Ces personnes ne sont plus inscrites." };
  } catch (error) {
    return unavailable("message non enregistré", error);
  }
}

export async function sendBatch(campaignId: string): Promise<BatchResult> {
  await requireAdmin();
  const id = idSchema.safeParse(campaignId);
  if (!id.success) return invalid;
  try {
    return (await sendNextBatch(id.data)) ?? { ok: false, error: "Ce message n'existe plus." };
  } catch (error) {
    return unavailable("envoi interrompu", error);
  }
}

/** Remet les échecs en attente ; l'envoi reprend ensuite avec `sendBatch`. */
export async function retryFailures(campaignId: string) {
  return runAdminAction(z.tuple([idSchema]), [campaignId], requeueFailures, () => {});
}
