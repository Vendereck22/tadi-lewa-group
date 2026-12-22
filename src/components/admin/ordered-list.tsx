"use client";

import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Eye,
  EyeOff,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { DeleteDialog } from "@/components/admin/delete-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { MoveDirection } from "@/lib/admin/ordering";
import type { AdminActionResult } from "@/lib/admin/run-action";
import { cn } from "@/lib/utils";

type OrderedItem = { id: string; name: string; published: boolean };

export type OrderedListActions = {
  onVisibilityChange: (id: string, published: boolean) => Promise<AdminActionResult>;
  onMove: (id: string, direction: MoveDirection) => Promise<AdminActionResult>;
  onDelete: (id: string) => Promise<AdminActionResult>;
};

type Props<Item extends OrderedItem> = OrderedListActions & {
  items: Item[];
  /** Page de modification, sans l'identifiant : « /admin/equipe » */
  basePath: string;
  /** « Membre », « Photo » : début des messages de confirmation */
  noun: string;
  /** Accorde les messages : « Photo supprimée » */
  feminine?: boolean;
  /** Nom complet pour les lecteurs d'écran ; le nom par défaut */
  describe?: (item: Item) => string;
  renderThumbnail: (item: Item) => ReactNode;
  /** Lignes sous le nom */
  renderDetails: (item: Item) => ReactNode;
  deleteText: (item: Item) => string;
};

/** Liste dont l'ordre est celui du site : déplacer, masquer, modifier, supprimer. */
export function OrderedList<Item extends OrderedItem>({
  items,
  basePath,
  noun,
  feminine,
  describe = (item) => item.name,
  renderThumbnail,
  renderDetails,
  deleteText,
  onVisibilityChange,
  onMove,
  onDelete,
}: Props<Item>) {
  const [toDelete, setToDelete] = useState<Item | null>(null);
  const [pending, startTransition] = useTransition();
  const agreement = feminine ? "e" : "";

  function run(action: () => Promise<AdminActionResult>, success?: { title: string; description: string }) {
    startTransition(async () => {
      const result = await action();
      setToDelete(null);
      if (!result.ok) toast.error(result.error);
      else if (success) toast.success(success.title, { description: success.description });
    });
  }

  return (
    <>
      <ol className="overflow-hidden rounded-2xl bg-card p-2 shadow-card dark:bg-secondary/60">
        {items.map((item, index) => {
          const isFirst = index === 0;
          const isLast = index === items.length - 1;
          return (
            <li key={item.id} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-muted/70 sm:gap-4 sm:px-3">
              <div className="flex shrink-0 flex-col">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={pending || isFirst}
                  aria-label={`Monter ${describe(item)}`}
                  onClick={() => run(() => onMove(item.id, "haut"))}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7"
                  disabled={pending || isLast}
                  aria-label={`Descendre ${describe(item)}`}
                  onClick={() => run(() => onMove(item.id, "bas"))}
                >
                  <ArrowDown />
                </Button>
              </div>

              {renderThumbnail(item)}

              <div className={cn("min-w-0 flex-1", !item.published && "opacity-60")}>
                <Link href={`${basePath}/${item.id}`} className="font-semibold break-words hover:text-brand">
                  {item.name}
                </Link>
                {renderDetails(item)}
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" disabled={pending} aria-label={`Actions pour ${describe(item)}`}>
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl">
                  <DropdownMenuItem asChild>
                    <Link href={`${basePath}/${item.id}`}>
                      <Pencil /> Modifier
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() =>
                      run(() => onVisibilityChange(item.id, !item.published), {
                        title: item.published ? `${noun} masqué${agreement}` : `${noun} visible sur le site`,
                        description: item.name,
                      })
                    }
                  >
                    {item.published ? <EyeOff /> : <Eye />}
                    {item.published ? "Masquer" : "Afficher"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled={isFirst} onSelect={() => run(() => onMove(item.id, "debut"))}>
                    <ArrowUpToLine /> Placer en premier
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={isLast} onSelect={() => run(() => onMove(item.id, "fin"))}>
                    <ArrowDownToLine /> Placer en dernier
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(item)}>
                    <Trash2 /> Supprimer
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        })}
      </ol>

      <DeleteDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={`Supprimer ${feminine ? "cette" : "ce"} ${noun.toLowerCase()} ?`}
        text={toDelete ? deleteText(toDelete) : ""}
        pending={pending}
        onConfirm={() =>
          toDelete && run(() => onDelete(toDelete.id), { title: `${noun} supprimé${agreement}`, description: toDelete.name })
        }
      />
    </>
  );
}
