"use client";

import { createPortal } from "react-dom";
import { ExhibitorBadge } from "@/components/admin/fairs/exhibitor-badge";
import type { BadgeItem, FairBadges } from "@/lib/admin/badges";

const PER_PAGE = 4;

/** Feuilles A4 de quatre badges, visibles seulement à l'impression (voir .print-sheet dans globals.css) */
export function BadgeSheet({ fair, badges }: { fair: FairBadges["fair"]; badges: BadgeItem[] }) {
  if (badges.length === 0) return null;
  const pages = Array.from({ length: Math.ceil(badges.length / PER_PAGE) }, (_, page) =>
    badges.slice(page * PER_PAGE, (page + 1) * PER_PAGE),
  );

  return createPortal(
    <div className="print-sheet">
      <style>{"@page { size: A4 portrait; margin: 0; }"}</style>
      {pages.map((page) => (
        <div key={page[0].id} className="grid h-[296mm] w-[210mm] grid-cols-2 content-start not-last:break-after-page">
          {page.map((badge) => (
            // Trait fin : repère de découpe
            <div key={badge.id} className="h-[148mm] w-[105mm] outline-[0.2mm] -outline-offset-[0.1mm] outline-[#b9c6de] outline-dashed">
              <ExhibitorBadge fair={fair} badge={badge} />
            </div>
          ))}
        </div>
      ))}
    </div>,
    document.body,
  );
}
