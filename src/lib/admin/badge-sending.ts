import "server-only";
import sharp from "sharp";
import { drawBadgeQr } from "@/lib/admin/badge-code";
import { formatBadgeCode, type SendBadgesResult } from "@/lib/admin/badges";
import { formatFairDates } from "@/lib/admin/fairs-data";
import { renderBadgeEmail } from "@/lib/badge-email";
import { prisma } from "@/lib/db";
import { describeMailError, MAIL_CONNECTIONS, MailError, openMailer, readFailure, type Mailer } from "@/lib/mail";
import { getContact } from "@/lib/settings";

const QR_CID = "badge-qr@tadilewa";
/** Pixels par case : image nette sur les écrans de téléphone */
const QR_SCALE = 12;

/** PNG : les messageries n'affichent pas le SVG */
function qrImage(code: string) {
  const { size, path } = drawBadgeQr(code);
  const pixels = size * QR_SCALE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pixels}" height="${pixels}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}"/></svg>`;
  return sharp(Buffer.from(svg)).png({ palette: true }).toBuffer();
}

/** Envoie un petit groupe de badges, chacun à l'adresse de l'inscription ; l'admin demande les suivants. */
export async function sendBadgeEmails(fairId: string, tableIds: string[]): Promise<SendBadgesResult> {
  let mailer: Mailer;
  try {
    mailer = await openMailer();
  } catch (error) {
    if (error instanceof MailError) return { ok: false, error: error.message };
    throw error;
  }

  const sent: string[] = [];
  const failures: { name: string; reason: string }[] = [];
  let stopped: string | undefined;

  try {
    const [queue, fr, en] = await Promise.all([
      prisma.fairTable.findMany({
        where: { fairId, id: { in: tableIds } },
        include: { fair: true, appointment: { select: { name: true, company: true, email: true, locale: true } } },
        orderBy: { number: "asc" },
      }),
      getContact("fr"),
      getContact("en"),
    ]);

    const sendOne = async ({ id, number, code, fair, appointment }: (typeof queue)[number]) => {
      const locale = appointment.locale === "en" ? "en" : "fr";
      const contact = locale === "en" ? en : fr;
      const { subject, html, text } = renderBadgeEmail(
        {
          locale,
          fair: fair.name,
          dates: formatFairDates(fair, locale),
          name: appointment.name,
          company: appointment.company,
          number,
          code: formatBadgeCode(code),
          qrCid: QR_CID,
        },
        { address: contact.address.join(", "), email: contact.email },
      );
      const content = await qrImage(code);
      try {
        await mailer.send({
          to: appointment.email,
          replyTo: contact.email,
          subject,
          html,
          text,
          attachments: [{ filename: "badge-qr.png", content, cid: QR_CID, contentType: "image/png" }],
        });
      } catch (error) {
        const { kind, reason } = readFailure(error);
        console.error("[badges] email non envoyé :", describeMailError(error));
        failures.push({ name: appointment.name, reason });
        if (kind === "limite") stopped = `${reason} Envoyez les autres plus tard.`;
        return;
      }
      sent.push(id);
      // updateMany : la table a pu être libérée pendant l'envoi
      await prisma.fairTable.updateMany({ where: { id }, data: { badgeSentAt: new Date(), badgeNumber: number } });
    };

    const worker = async () => {
      while (stopped === undefined) {
        const next = queue.shift();
        if (!next) return;
        await sendOne(next);
      }
    };
    const workers = await Promise.allSettled(Array.from({ length: MAIL_CONNECTIONS }, worker));
    const crash = workers.find((result) => result.status === "rejected");
    if (crash) throw crash.reason;
  } finally {
    mailer.close();
  }

  // Tout le groupe refusé : le problème vient de la messagerie, pas des adresses
  if (sent.length === 0 && failures.length > 2) stopped ??= "Le serveur d'envoi refuse les messages. Réessayez dans quelques minutes.";
  return { ok: true, sent, failures, stopped };
}
