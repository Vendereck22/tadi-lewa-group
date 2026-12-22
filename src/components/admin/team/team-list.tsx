"use client";

import { UserRound } from "lucide-react";
import Image from "next/image";
import { OrderedList, type OrderedListActions } from "@/components/admin/ordered-list";
import { Badge } from "@/components/ui/badge";
import { isIncomplete, teamPoleLabels, type AdminMember } from "@/lib/admin/team";

export function TeamList(props: OrderedListActions & { items: AdminMember[] }) {
  return (
    <OrderedList
      {...props}
      basePath="/admin/equipe"
      noun="Membre"
      describe={(item) => `${item.name}, ${item.roleFr}`}
      renderThumbnail={(item) => (
        <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-brand dark:bg-brand/15">
          {item.photo ? (
            <Image src={item.photo} alt="" fill sizes="56px" className="object-cover object-top" />
          ) : (
            <UserRound aria-hidden="true" className="size-6" />
          )}
        </div>
      )}
      renderDetails={(item) => (
        <>
          <p className="text-sm break-words text-muted-foreground">{item.roleFr}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Badge variant="secondary">{teamPoleLabels[item.pole]}</Badge>
            {item.isFounder && <Badge>Fondateur</Badge>}
            {!item.published && <Badge variant="secondary" className="bg-muted text-muted-foreground">Masqué</Badge>}
            {isIncomplete(item) && (
              <Badge variant="secondary" className="bg-muted text-muted-foreground">
                À compléter
              </Badge>
            )}
          </div>
        </>
      )}
      deleteText={(item) =>
        `${item.name} (${item.roleFr}) sera retiré du site, en français et en anglais. Cette action est définitive.`
      }
    />
  );
}
