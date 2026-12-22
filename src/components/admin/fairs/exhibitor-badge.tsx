import Image from "next/image";
import { formatBadgeCode, type BadgeItem, type FairBadges } from "@/lib/admin/badges";
import { cn } from "@/lib/utils";

/**
 * Badge au format A6 (105 × 148 mm). Toutes les tailles suivent la largeur (cqw) : l'aperçu à l'écran
 * et la feuille imprimée sont identiques. Couleurs fixes : un badge ne passe pas en mode sombre.
 */
export function ExhibitorBadge({ fair, badge }: { fair: FairBadges["fair"]; badge: BadgeItem }) {
  const length = badge.name.length;
  return (
    <div className="@container aspect-[105/148] w-full overflow-hidden bg-white text-[#0a2a66] [print-color-adjust:exact]">
      <div className="flex h-full flex-col">
        <div className="bg-[#0a2a66] px-[7cqw] pt-[7cqw] pb-[6cqw] text-white">
          {/* unoptimized : une seule image, la même pour tous les badges de la feuille */}
          <Image
            src="/logo/logo-horizontal-white.png"
            alt="TADI LEWA GROUP"
            width={642}
            height={192}
            unoptimized
            loading="eager"
            className="h-[11cqw] w-auto"
          />
          <p className="mt-[4.5cqw] line-clamp-2 font-heading text-[5.4cqw] leading-[1.2] font-bold">{fair.name}</p>
          <p className="mt-[1cqw] text-[3.8cqw]">{fair.dates}</p>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-center px-[7cqw]">
          <p className="text-[3.6cqw] font-bold tracking-[0.18em] text-[#1a73d9] uppercase">Exposant</p>
          <p
            className={cn(
              length > 45 ? "text-[5.6cqw]" : length > 22 ? "text-[7.2cqw]" : "text-[9cqw]",
              "mt-[1.5cqw] line-clamp-3 font-heading leading-[1.15] font-extrabold break-words",
            )}
          >
            {badge.name}
          </p>
          {badge.company && (
            <p className="mt-[1.5cqw] line-clamp-2 text-[4.8cqw] leading-[1.25] break-words text-[#42506e]">{badge.company}</p>
          )}
        </div>

        <div className="flex items-end justify-between px-[7cqw] pb-[7cqw]">
          <div>
            <p className="text-[3.6cqw] font-bold tracking-[0.18em] text-[#1a73d9] uppercase">Table</p>
            <p className="font-heading text-[22cqw] leading-none font-extrabold tabular-nums">{badge.number}</p>
          </div>
          <div className="-mr-[3cqw] flex flex-col items-center">
            <svg
              viewBox={`0 0 ${badge.qr.size} ${badge.qr.size}`}
              shapeRendering="crispEdges"
              role="img"
              aria-label="Code QR du badge"
              className="size-[40cqw]"
            >
              <path d={badge.qr.path} fill="#000" />
            </svg>
            <p className="-mt-[2cqw] text-[3.8cqw] font-semibold tracking-[0.12em] tabular-nums">
              {formatBadgeCode(badge.code)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
