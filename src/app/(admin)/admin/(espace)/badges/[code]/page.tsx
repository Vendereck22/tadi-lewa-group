import { Mail, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCard, UnknownBadge } from "@/components/admin/fairs/badge-card";
import { Button } from "@/components/ui/button";
import { checkInBadge } from "@/lib/actions/admin-fairs";
import { requireAdmin } from "@/lib/admin/auth";
import { findBadge } from "@/lib/admin/badges-data";
import { entranceHref } from "@/lib/admin/entrance";
import { fairHref, fairsPath } from "@/lib/admin/fairs";
import { telHref } from "@/lib/data/site";

export const metadata: Metadata = { title: "Badge" };

/** Badge scanné par un compte connecté. Les agents sans compte restent sur /badge/<code>. */
export default async function BadgePage({ params }: PageProps<"/admin/badges/[code]">) {
  await requireAdmin();
  const badge = await findBadge((await params).code);

  if (!badge) {
    return (
      <UnknownBadge
        action={
          <Button asChild variant="secondary">
            <Link href={fairsPath}>Voir les foires</Link>
          </Button>
        }
      >
        Ce code n&apos;existe pas, ou la table a été libérée. Vérifiez le nom de l&apos;exposant dans la liste de la foire.
      </UnknownBadge>
    );
  }

  const { fair, exhibitor } = badge;
  const open = fair.state === "En cours";
  return (
    <BadgeCard badge={badge} onCheckIn={checkInBadge}>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Button asChild variant="secondary">
          {exhibitor.phone ? (
            <a href={telHref(exhibitor.phone)}>
              <Phone /> Appeler
            </a>
          ) : (
            <a href={`mailto:${encodeURIComponent(exhibitor.email)}`}>
              <Mail /> Écrire
            </a>
          )}
        </Button>
        <Button asChild variant="secondary">
          <Link href={open ? entranceHref(fair.id) : fairHref(fair.id)}>{open ? "Liste d'entrée" : "Voir la foire"}</Link>
        </Button>
      </div>
    </BadgeCard>
  );
}
