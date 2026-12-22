"use client";

import Image from "next/image";
import { OrderedList, type OrderedListActions } from "@/components/admin/ordered-list";
import { Badge } from "@/components/ui/badge";
import { sectorLabels, type AdminGalleryPhoto } from "@/lib/admin/galleries";

const mutedBadge = "bg-muted text-muted-foreground";

export function GalleryList(props: OrderedListActions & { items: AdminGalleryPhoto[] }) {
  return (
    <OrderedList
      {...props}
      basePath="/admin/galeries"
      noun="Photo"
      feminine
      describe={(item) => (item.alt ? `${item.name}, ${item.alt}` : item.name)}
      renderThumbnail={(item) => (
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
          <Image
            src={item.photo}
            alt=""
            fill
            sizes="64px"
            style={{ objectPosition: item.position }}
            className="object-cover"
          />
        </div>
      )}
      renderDetails={(item) => (
        <>
          <p className="line-clamp-2 text-sm break-words text-muted-foreground">{item.subtitleFr || item.alt}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 empty:hidden">
            {item.gallery === "ENTREPRENEURS" && <Badge variant="secondary">{sectorLabels[item.sector]}</Badge>}
            {item.gallery === "PANELISTES" && !item.personName && (
              <Badge variant="secondary" className={mutedBadge}>
                Nom à ajouter
              </Badge>
            )}
            {!item.published && (
              <Badge variant="secondary" className={mutedBadge}>
                Masquée
              </Badge>
            )}
          </div>
        </>
      )}
      deleteText={(item) =>
        `« ${item.name} » sera retirée de cette galerie avec ses textes. La photo reste dans la Médiathèque.`
      }
    />
  );
}
