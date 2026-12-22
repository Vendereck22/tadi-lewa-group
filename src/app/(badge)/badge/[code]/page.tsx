import { redirect } from "next/navigation";
import { BadgeCard, UnknownBadge } from "@/components/admin/fairs/badge-card";
import { AccessForm } from "@/components/badge/access-form";
import { confirmArrival, enterAccessCode } from "@/lib/actions/badge";
import { getAdminUser } from "@/lib/admin/auth";
import { badgeHref } from "@/lib/admin/badges";
import { findBadge } from "@/lib/admin/badges-data";
import { getBadgeAccess } from "@/lib/admin/entrance-code-data";

/**
 * Page ouverte par le code QR d'un badge, avec la caméra normale d'un téléphone.
 * Sans le code d'accès, elle ne dit rien : ni le nom de l'exposant, ni si le badge existe.
 */
export default async function ScannedBadgePage({ params }: PageProps<"/badge/[code]">) {
  const { code } = await params;
  // Un compte admin n'a pas besoin du code : il voit la fiche complète
  if (await getAdminUser()) redirect(badgeHref(code));

  const access = await getBadgeAccess();
  if (!access) return <AccessForm action={enterAccessCode} />;

  const badge = await findBadge(code);
  return (
    <>
      {badge ? (
        <BadgeCard badge={badge} onCheckIn={confirmArrival} />
      ) : (
        <UnknownBadge>Ce code n&apos;existe pas, ou la table a été libérée. Prévenez votre responsable.</UnknownBadge>
      )}
      <p className="text-center text-sm text-muted-foreground">
        Pour continuer, scannez le badge suivant avec la caméra.
        <br />
        Accès ouvert jusqu&apos;au {access.until}.
      </p>
    </>
  );
}
