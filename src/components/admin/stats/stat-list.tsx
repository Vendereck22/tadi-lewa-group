"use client";

import { OrderedList, type OrderedListActions } from "@/components/admin/ordered-list";
import { Badge } from "@/components/ui/badge";
import { formatFigure, type AdminStat } from "@/lib/admin/stats";

const figure = ({ value, suffix }: AdminStat) => formatFigure(Number(value), suffix);

export function StatList(props: OrderedListActions & { items: AdminStat[] }) {
  return (
    <OrderedList
      {...props}
      basePath="/admin/chiffres"
      noun="Chiffre"
      describe={(item) => `${figure(item)} ${item.name}`}
      renderThumbnail={(item) => (
        <span className="flex h-14 w-24 shrink-0 items-center justify-center rounded-xl bg-secondary font-heading text-lg font-extrabold whitespace-nowrap text-brand sm:w-32 sm:text-xl dark:bg-brand/15">
          {figure(item)}
        </span>
      )}
      renderDetails={(item) => (
        <>
          <p lang="en" className="text-sm break-words text-muted-foreground">
            {item.labelEn}
          </p>
          {!item.published && (
            <Badge variant="secondary" className="mt-1.5 bg-muted text-muted-foreground">
              Masqué
            </Badge>
          )}
        </>
      )}
      deleteText={(item) =>
        `« ${figure(item)} ${item.name} » sera retiré du site, en français et en anglais. Cette action est définitive.`
      }
    />
  );
}
