"use client";

import { OrderedList, type OrderedListActions } from "@/components/admin/ordered-list";
import { LogoImage } from "@/components/shared/logo-image";
import { Badge } from "@/components/ui/badge";
import type { AdminPartner } from "@/lib/admin/partners";

export function PartnerList(props: OrderedListActions & { items: AdminPartner[] }) {
  return (
    <OrderedList
      {...props}
      basePath="/admin/partenaires"
      noun="Partenaire"
      renderThumbnail={(item) => (
        <div className="flex h-12 w-20 shrink-0 items-center justify-center sm:w-28">
          <LogoImage
            logo={item.logo}
            logoDark={item.logoDark}
            alt=""
            width={112}
            height={48}
            className="size-full object-contain"
          />
        </div>
      )}
      renderDetails={(item) => (
        <>
          {item.website && (
            <p className="truncate text-sm text-muted-foreground">{new URL(item.website).hostname.replace(/^www\./, "")}</p>
          )}
          {!item.published && (
            <Badge variant="secondary" className="mt-1.5 bg-muted text-muted-foreground">
              Masqué
            </Badge>
          )}
        </>
      )}
      deleteText={(item) => `${item.name} et son logo seront retirés du site. Cette action est définitive.`}
    />
  );
}
