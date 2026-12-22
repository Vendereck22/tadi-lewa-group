import "server-only";
import type { CampaignAudience } from "@/generated/prisma/enums";
import { reachableExhibitor } from "@/lib/admin/inbox-data";
import type { BatchResult, NewsletterMessageValues } from "@/lib/admin/newsletter";
import { getProgress } from "@/lib/admin/newsletter-data";
import { prisma } from "@/lib/db";
import {
  describeMailError,
  MAIL_CONNECTIONS,
  MailError,
  openMailer,
  readFailure,
  type Mailer,
  type OutgoingMail,
} from "@/lib/mail";
import { renderNewsletter, type NewsletterFooter } from "@/lib/newsletter-email";
import { getContact } from "@/lib/settings";
import { publicSiteUrl } from "@/lib/site-url";

// Envoi par petits groupes : l'admin en demande un nouveau tant qu'il reste des destinataires.
// Un hébergeur coupe les traitements trop longs ; ici, une coupure ne perd que le groupe en cours.

const BATCH_SIZE = 15;
const TIME_BUDGET = 20_000;
/** Au-delà, une ligne « en cours » vient d'un envoi interrompu */
const STALE_AFTER = 5 * 60 * 1000;
/** Refus à la suite qui ne viennent pas de l'adresse : la messagerie a un problème, on s'arrête */
const MAX_REFUSALS = 3;

/** `token` : lien de désabonnement, pour les abonnés */
type Recipient = { email: string; locale: string; token?: string };

/** Prépare l'email d'un destinataire, dans sa langue pour le bas de page */
async function prepareMessage(audience: CampaignAudience, message: NewsletterMessageValues) {
  const site = publicSiteUrl();
  const [fr, en] = await Promise.all([getContact("fr"), getContact("en")]);

  return ({ email, locale, token }: Recipient): OutgoingMail => {
    const language = locale === "en" ? "en" : "fr";
    const contact = language === "en" ? en : fr;
    const page = language === "en" ? "/en/desabonnement" : "/desabonnement";
    const { subject, html, text } = renderNewsletter(message, {
      audience,
      locale: language,
      address: contact.address.join(", "),
      email: contact.email,
      unsubscribeUrl: site && token ? `${site}${page}?jeton=${token}` : null,
    });
    const mail = { to: email, replyTo: contact.email, subject, html, text };
    if (audience === "EXPOSANTS") return mail;
    return {
      ...mail,
      // Bouton « Se désabonner » de Gmail et des autres messageries
      headers: site
        ? {
            "List-Unsubscribe": `<${site}/api/newsletter/desabonnement?jeton=${token}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          }
        : { "List-Unsubscribe": `<mailto:${contact.email}?subject=desabonnement>` },
    };
  };
}

/** Bas de page de l'aperçu, en français */
export async function getNewsletterFooter(audience: CampaignAudience): Promise<NewsletterFooter> {
  const { address, email } = await getContact("fr");
  return { audience, locale: "fr", address: address.join(", "), email, unsubscribeUrl: publicSiteUrl() && "#" };
}

/** Envoi d'essai, à l'admin connecté seulement */
export async function sendTest(audience: CampaignAudience, message: NewsletterMessageValues, to: string) {
  let mailer: Mailer | undefined;
  try {
    mailer = await openMailer();
    const prepare = await prepareMessage(audience, message);
    // Lien de désabonnement sans effet : ce jeton n'appartient à aucun abonné
    await mailer.send(prepare({ email: to, locale: "fr", token: "00000000-0000-4000-8000-000000000000" }));
    return true;
  } catch (error) {
    if (error instanceof MailError) return { error: error.message };
    console.error("[newsletter] essai non envoyé :", describeMailError(error));
    return { error: readFailure(error).reason };
  } finally {
    mailer?.close();
  }
}

/** Réserve des destinataires : deux envois lancés en même temps ne prennent jamais les mêmes. */
async function claimDeliveries(campaignId: string) {
  const claimed = await prisma.$queryRaw<{ id: string }[]>`
    WITH "next" AS MATERIALIZED (
      SELECT "id" FROM "NewsletterDelivery"
      WHERE "campaignId" = ${campaignId} AND "status" = 'EN_ATTENTE'
      ORDER BY "id" LIMIT ${BATCH_SIZE} FOR UPDATE SKIP LOCKED
    )
    UPDATE "NewsletterDelivery" AS "delivery"
    SET "status" = 'EN_COURS', "updatedAt" = now() AT TIME ZONE 'UTC'
    FROM "next" WHERE "delivery"."id" = "next"."id"
    RETURNING "delivery"."id"`;
  return prisma.newsletterDelivery.findMany({
    where: { id: { in: claimed.map((row) => row.id) } },
    select: {
      id: true,
      subscriber: { select: { email: true, locale: true, token: true, status: true } },
      appointment: { select: { email: true, locale: true, profile: true, status: true } },
    },
  });
}

/** Le destinataire, ou la raison de ne plus lui écrire : la situation a pu changer depuis le départ de l'envoi */
function readRecipient(
  audience: CampaignAudience,
  { subscriber, appointment }: Awaited<ReturnType<typeof claimDeliveries>>[number],
): Recipient | string {
  if (audience === "ABONNES") return subscriber?.status === "ACTIF" ? subscriber : "Désinscrit avant l'envoi.";
  if (!appointment) return "Inscription supprimée avant l'envoi.";
  const reachable = appointment.profile === reachableExhibitor.profile && appointment.status !== reachableExhibitor.status.not;
  return reachable ? appointment : "Inscription annulée ou changée de rubrique avant l'envoi.";
}

/** Envoie le groupe suivant. Null si le message n'existe plus. */
export async function sendNextBatch(campaignId: string): Promise<BatchResult | null> {
  const campaign = await prisma.newsletterCampaign.findUnique({
    where: { id: campaignId },
    select: { audience: true, subject: true, body: true },
  });
  if (!campaign) return null;

  // Interrompu en plein envoi : l'email est peut-être parti, on ne le renvoie pas sans l'avis de l'admin
  await prisma.newsletterDelivery.updateMany({
    where: { campaignId, status: "EN_COURS", updatedAt: { lt: new Date(Date.now() - STALE_AFTER) } },
    data: { status: "ECHEC", error: "Envoi interrompu : le message est peut-être arrivé." },
  });

  let mailer: Mailer;
  try {
    mailer = await openMailer();
  } catch (error) {
    if (!(error instanceof MailError)) throw error;
    return { ok: true, progress: await getProgress(campaignId), error: error.message };
  }

  const startedAt = Date.now();
  let stopped: string | undefined;
  let refusals = 0;
  let queue: Awaited<ReturnType<typeof claimDeliveries>> = [];

  try {
    const prepare = await prepareMessage(campaign.audience, campaign);
    queue = await claimDeliveries(campaignId);

    const sendOne = async (delivery: (typeof queue)[number]) => {
      const { id } = delivery;
      const save = (data: { status: "ENVOYE" | "ECHEC" | "EN_ATTENTE"; error?: string }) =>
        prisma.newsletterDelivery.update({ where: { id }, data });

      const recipient = readRecipient(campaign.audience, delivery);
      if (typeof recipient === "string") {
        await save({ status: "ECHEC", error: recipient });
        return;
      }
      try {
        await mailer.send(prepare(recipient));
      } catch (error) {
        const { kind, reason } = readFailure(error);
        console.error("[newsletter] email non envoyé :", describeMailError(error));
        if (kind === "limite") {
          stopped = `${reason} Reprenez l'envoi plus tard : il continuera où il s'est arrêté.`;
          await save({ status: "EN_ATTENTE" });
          return;
        }
        await save({ status: "ECHEC", error: reason });
        refusals = kind === "autre" ? refusals + 1 : 0;
        if (refusals >= MAX_REFUSALS) stopped = "Le serveur d'envoi refuse les messages. Réessayez dans quelques minutes.";
        return;
      }
      refusals = 0;
      await save({ status: "ENVOYE" });
    };

    const worker = async () => {
      while (stopped === undefined && Date.now() - startedAt < TIME_BUDGET) {
        const next = queue.shift();
        if (!next) return;
        await sendOne(next);
      }
    };
    // allSettled : si l'un échoue (base injoignable), on attend les autres avant de libérer la file
    const stop = (error: unknown) => {
      stopped ??= "";
      throw error;
    };
    const workers = await Promise.allSettled(Array.from({ length: MAIL_CONNECTIONS }, () => worker().catch(stop)));
    const crash = workers.find((result) => result.status === "rejected");
    if (crash) throw crash.reason;
  } finally {
    mailer.close();
    // Réservés mais pas encore envoyés
    if (queue.length > 0) {
      await prisma.newsletterDelivery.updateMany({
        where: { id: { in: queue.map((delivery) => delivery.id) }, status: "EN_COURS" },
        data: { status: "EN_ATTENTE" },
      });
    }
  }

  return { ok: true, progress: await getProgress(campaignId), error: stopped };
}
